import { ipcMain } from 'electron'
import { getDb, persistDb } from '../../db/database'
import { queryAll, queryOne, run, transaction } from '../../db/sqljs-helpers'

export function registerBudgetHandlers(): void {
  ipcMain.handle('budgets:getByPatient', async (_, patientId: number) => {
    try {
      const db = getDb()
      const budgets = queryAll(db, `
        SELECT pr.*, u.nombre as odontologo_nombre, u.apellido as odontologo_apellido,
          os.nombre as obra_social_nombre,
          COALESCE((SELECT SUM(pa.monto) FROM pagos pa WHERE pa.presupuesto_id = pr.id), 0) as total_pagado
        FROM presupuestos pr
        LEFT JOIN usuarios u ON pr.odontologo_id = u.id
        LEFT JOIN obras_sociales os ON pr.obra_social_id = os.id
        WHERE pr.paciente_id = ? AND pr.activo = 1
        ORDER BY pr.fecha DESC
      `, [patientId])

      const result = budgets.map((budget: any) => {
        const lineas = queryAll(db, `SELECT * FROM presupuesto_lineas WHERE presupuesto_id = ?`, [budget.id])
        return { ...budget, lineas, saldo_pendiente: (budget.total || 0) - (budget.total_pagado || 0) }
      })
      return { success: true, data: result }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('budgets:create', async (_, data: any) => {
    try {
      const db = getDb()
      const total = (data.lineas || []).reduce((s: number, l: any) => s + l.subtotal, 0)
      const id = transaction(db, () => {
        const bid = run(db, `
          INSERT INTO presupuestos (paciente_id, plan_id, odontologo_id, vigencia_dias, total, obra_social_id, monto_obra_social, observaciones)
          VALUES (?,?,?,?,?,?,?,?)
        `, [data.paciente_id, data.plan_id || null, data.odontologo_id, data.vigencia_dias || 30, total, data.obra_social_id || null, data.monto_obra_social || 0, data.observaciones || null])
        for (const linea of (data.lineas || [])) {
          run(db, `INSERT INTO presupuesto_lineas (presupuesto_id, plan_item_id, descripcion, pieza_fdi, cantidad, costo_unitario, subtotal) VALUES (?,?,?,?,?,?,?)`,
            [bid, linea.plan_item_id || null, linea.descripcion, linea.pieza_fdi || null, linea.cantidad || 1, linea.costo_unitario, linea.subtotal])
        }
        return bid
      })
      persistDb()
      return { success: true, id }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('budgets:update', async (_, data: any) => {
    try {
      const db = getDb()
      run(db, `UPDATE presupuestos SET estado=?, observaciones=? WHERE id=?`, [data.estado, data.observaciones || null, data.id])
      persistDb()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('budgets:addPayment', async (_, data: any) => {
    try {
      const db = getDb()
      const budget = queryOne(db, `SELECT total FROM presupuestos WHERE id=?`, [data.presupuesto_id])
      const paid = queryOne(db, `SELECT COALESCE(SUM(monto),0) as total FROM pagos WHERE presupuesto_id=?`, [data.presupuesto_id])
      const totalPaid = (paid?.total as number) || 0
      const budgetTotal = (budget?.total as number) || 0

      if ((totalPaid + data.monto) > budgetTotal * 1.01) {
        return { success: false, error: 'El pago supera el total del presupuesto' }
      }
      const id = run(db, `
        INSERT INTO pagos (presupuesto_id, paciente_id, fecha, monto, medio, comprobante, notas, registrado_por)
        VALUES (?,?,?,?,?,?,?,?)
      `, [data.presupuesto_id, data.paciente_id, data.fecha || new Date().toISOString().split('T')[0], data.monto, data.medio || 'efectivo', data.comprobante || null, data.notas || null, data.registrado_por || null])
      persistDb()
      return { success: true, id }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('budgets:getPayments', async (_, budgetId: number) => {
    try {
      const db = getDb()
      const payments = queryAll(db, `
        SELECT pa.*, u.nombre as registrado_por_nombre, u.apellido as registrado_por_apellido
        FROM pagos pa
        LEFT JOIN usuarios u ON pa.registrado_por = u.id
        WHERE pa.presupuesto_id = ?
        ORDER BY pa.fecha DESC
      `, [budgetId])
      return { success: true, data: payments }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('budgets:getCashReport', async (_, params: any) => {
    try {
      const db = getDb()
      const payments = queryAll(db, `
        SELECT pa.*, p.nombre as paciente_nombre, p.apellido as paciente_apellido,
          pr.total as presupuesto_total
        FROM pagos pa
        JOIN pacientes p ON pa.paciente_id = p.id
        JOIN presupuestos pr ON pa.presupuesto_id = pr.id
        WHERE pa.fecha BETWEEN ? AND ?
        ORDER BY pa.fecha DESC
      `, [params.desde, params.hasta])

      const totals = {
        total: payments.reduce((s: number, p: any) => s + (p.monto || 0), 0),
        efectivo: payments.filter((p: any) => p.medio === 'efectivo').reduce((s: number, p: any) => s + (p.monto || 0), 0),
        transferencia: payments.filter((p: any) => p.medio === 'transferencia').reduce((s: number, p: any) => s + (p.monto || 0), 0),
      }
      return { success: true, data: { payments, totals } }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('budgets:getAranceles', async () => {
    try {
      const db = getDb()
      const aranceles = queryAll(db, `SELECT * FROM aranceles WHERE activo=1 ORDER BY categoria, descripcion`)
      return { success: true, data: aranceles }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('budgets:updateArancel', async (_, data: any) => {
    try {
      const db = getDb()
      if (data.id) {
        run(db, `UPDATE aranceles SET descripcion=?, costo=?, updated_at=datetime('now') WHERE id=?`, [data.descripcion ?? null, data.costo, data.id])
      } else {
        run(db, `INSERT INTO aranceles (codigo, descripcion, costo, categoria) VALUES (?,?,?,?)`, [data.codigo, data.descripcion, data.costo, data.categoria])
      }
      persistDb()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('budgets:generatePdf', async (_, budgetId: number) => {
    try {
      const db = getDb()
      const budget = queryOne(db, `
        SELECT pr.*, p.nombre as paciente_nombre, p.apellido as paciente_apellido, p.dni as paciente_dni,
          u.nombre as odontologo_nombre, u.apellido as odontologo_apellido, u.matricula,
          os.nombre as obra_social_nombre
        FROM presupuestos pr
        JOIN pacientes p ON pr.paciente_id = p.id
        JOIN usuarios u ON pr.odontologo_id = u.id
        LEFT JOIN obras_sociales os ON pr.obra_social_id = os.id
        WHERE pr.id = ?
      `, [budgetId])
      const lineas = queryAll(db, `SELECT * FROM presupuesto_lineas WHERE presupuesto_id=?`, [budgetId])
      const configRows = queryAll(db, `SELECT clave, valor FROM configuracion`)
      const configMap = Object.fromEntries(configRows.map((c: any) => [c.clave, c.valor]))
      return { success: true, data: { budget, lineas, config: configMap } }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })
}
