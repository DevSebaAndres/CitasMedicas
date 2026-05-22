import { ipcMain } from 'electron'
import { getDb, persistDb } from '../../db/database'
import { queryAll, queryOne, run } from '../../db/sqljs-helpers'

export function registerPatientHandlers(): void {
  ipcMain.handle('patients:getAll', async (_, search?: string) => {
    try {
      const db = getDb()
      let patients: any[]
      if (search && search.trim()) {
        const q = `%${search.trim()}%`
        patients = queryAll(db, `
          SELECT p.*, u.nombre as odontologo_nombre, u.apellido as odontologo_apellido,
            (SELECT t.fecha FROM turnos t WHERE t.paciente_id=p.id AND t.estado='pendiente' AND t.fecha >= date('now') ORDER BY t.fecha, t.hora_inicio LIMIT 1) as proximo_turno_fecha,
            (SELECT COALESCE(SUM(pr.total),0) - COALESCE((SELECT SUM(pa.monto) FROM pagos pa JOIN presupuestos pr2 ON pa.presupuesto_id=pr2.id WHERE pr2.paciente_id=p.id),0) FROM presupuestos pr WHERE pr.paciente_id=p.id AND pr.activo=1) as saldo_pendiente
          FROM pacientes p
          LEFT JOIN usuarios u ON p.odontologo_id = u.id
          WHERE p.activo = 1 AND (p.nombre LIKE ? OR p.apellido LIKE ? OR p.dni LIKE ?)
          ORDER BY p.apellido, p.nombre LIMIT 100
        `, [q, q, q])
      } else {
        patients = queryAll(db, `
          SELECT p.*, u.nombre as odontologo_nombre, u.apellido as odontologo_apellido,
            (SELECT COALESCE(SUM(pr.total),0) - COALESCE((SELECT SUM(pa.monto) FROM pagos pa JOIN presupuestos pr2 ON pa.presupuesto_id=pr2.id WHERE pr2.paciente_id=p.id),0) FROM presupuestos pr WHERE pr.paciente_id=p.id AND pr.activo=1) as saldo_pendiente
          FROM pacientes p
          LEFT JOIN usuarios u ON p.odontologo_id = u.id
          WHERE p.activo = 1
          ORDER BY p.apellido, p.nombre LIMIT 200
        `)
      }
      return { success: true, data: patients }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('patients:getById', async (_, id: number) => {
    try {
      const db = getDb()
      const patient = queryOne(db, `
        SELECT p.*, u.nombre as odontologo_nombre, u.apellido as odontologo_apellido,
          (SELECT COALESCE(SUM(pr.total),0) - COALESCE((SELECT SUM(pa2.monto) FROM pagos pa2 JOIN presupuestos pr2 ON pa2.presupuesto_id=pr2.id WHERE pr2.paciente_id=p.id),0) FROM presupuestos pr WHERE pr.paciente_id=p.id AND pr.activo=1) as saldo_pendiente
        FROM pacientes p
        LEFT JOIN usuarios u ON p.odontologo_id = u.id
        WHERE p.id = ?
      `, [id])
      if (!patient) return { success: false, error: 'Paciente no encontrado' }

      // Get insurance
      const obras = queryAll(db, `
        SELECT pos.*, os.nombre as os_nombre
        FROM paciente_obras_sociales pos
        JOIN obras_sociales os ON pos.obra_social_id = os.id
        WHERE pos.paciente_id = ? AND pos.activo = 1
      `, [id])
      patient.obras_sociales = obras

      // Next appointment
      const proximo = queryOne(db, `
        SELECT fecha, hora_inicio FROM turnos
        WHERE paciente_id = ? AND estado IN ('pendiente','confirmado') AND fecha >= date('now')
        ORDER BY fecha, hora_inicio LIMIT 1
      `, [id])
      patient.proximo_turno = proximo

      return { success: true, data: patient }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('patients:create', async (_, data: any) => {
    try {
      const db = getDb()
      const id = run(db, `
        INSERT INTO pacientes (nombre, apellido, dni, fecha_nac, sexo, telefono, email, domicilio, ocupacion,
          contacto_emergencia_nombre, contacto_emergencia_tel, odontologo_id, alergias, medicacion,
          condiciones_sistemicas, notas_alerta)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      `, [
        data.nombre, data.apellido, data.dni, data.fecha_nac, data.sexo, data.telefono,
        data.email || null, data.domicilio || null, data.ocupacion || null,
        data.contacto_emergencia_nombre || null, data.contacto_emergencia_tel || null,
        data.odontologo_id || null, data.alergias || null, data.medicacion || null,
        data.condiciones_sistemicas || null, data.notas_alerta || null
      ])
      persistDb()
      return { success: true, id }
    } catch (err: any) {
      if ((err.message as string)?.includes('UNIQUE')) return { success: false, error: 'Ya existe un paciente con ese DNI' }
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('patients:update', async (_, data: any) => {
    try {
      const db = getDb()
      run(db, `
        UPDATE pacientes SET nombre=?, apellido=?, dni=?, fecha_nac=?, sexo=?, telefono=?,
          email=?, domicilio=?, ocupacion=?, contacto_emergencia_nombre=?, contacto_emergencia_tel=?,
          odontologo_id=?, alergias=?, medicacion=?, condiciones_sistemicas=?, notas_alerta=?,
          updated_at=datetime('now')
        WHERE id=?
      `, [
        data.nombre, data.apellido, data.dni, data.fecha_nac, data.sexo, data.telefono,
        data.email || null, data.domicilio || null, data.ocupacion || null,
        data.contacto_emergencia_nombre || null, data.contacto_emergencia_tel || null,
        data.odontologo_id || null, data.alergias || null, data.medicacion || null,
        data.condiciones_sistemicas || null, data.notas_alerta || null, data.id
      ])
      persistDb()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('patients:deactivate', async (_, id: number) => {
    try {
      const db = getDb()
      run(db, `UPDATE pacientes SET activo=0, updated_at=datetime('now') WHERE id=?`, [id])
      persistDb()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('patients:getInsurances', async (_, patientId: number) => {
    try {
      const db = getDb()
      const data = queryAll(db, `
        SELECT pos.*, os.nombre as os_nombre
        FROM paciente_obras_sociales pos
        JOIN obras_sociales os ON pos.obra_social_id = os.id
        WHERE pos.paciente_id = ? AND pos.activo = 1
      `, [patientId])
      return { success: true, data }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('patients:addInsurance', async (_, data: any) => {
    try {
      const db = getDb()
      const id = run(db, `
        INSERT INTO paciente_obras_sociales (paciente_id, obra_social_id, numero_afiliado, plan, fecha_vigencia)
        VALUES (?,?,?,?,?)
      `, [data.paciente_id, data.obra_social_id, data.numero_afiliado || null, data.plan || null, data.fecha_vigencia || null])
      persistDb()
      return { success: true, id }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('patients:removeInsurance', async (_, id: number) => {
    try {
      const db = getDb()
      run(db, `UPDATE paciente_obras_sociales SET activo=0 WHERE id=?`, [id])
      persistDb()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })
}
