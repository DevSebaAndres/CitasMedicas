import { ipcMain, dialog } from 'electron'
import { getDb, persistDb } from '../../db/database'
import { queryAll, queryOne, run, transaction } from '../../db/sqljs-helpers'
import { app } from 'electron'
import path from 'path'
import fs from 'fs'
import { v4 as uuidv4 } from 'uuid'

export function registerHCOHandlers(): void {
  ipcMain.handle('hco:getByPatient', async (_, patientId: number) => {
    try {
      const db = getDb()
      const hco = queryOne(db, `SELECT * FROM hco WHERE paciente_id = ?`, [patientId])
      return { success: true, data: hco || null }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('hco:createOrGet', async (_, patientId: number) => {
    try {
      const db = getDb()
      let hco = queryOne(db, `SELECT * FROM hco WHERE paciente_id = ?`, [patientId])
      if (!hco) {
        const id = run(db, `INSERT INTO hco (paciente_id) VALUES (?)`, [patientId])
        run(db, `UPDATE pacientes SET fecha_primera_consulta=date('now'), updated_at=datetime('now') WHERE id=? AND fecha_primera_consulta IS NULL`, [patientId])
        hco = queryOne(db, `SELECT * FROM hco WHERE id = ?`, [id])
        persistDb()
      }
      return { success: true, data: hco }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('hco:updateAntecedentes', async (_, data: any) => {
    try {
      const db = getDb()
      run(db, `
        UPDATE hco SET tipo_odontograma=?, anteced_enfermedades=?, anteced_medicacion=?,
          anteced_alergias=?, anteced_embarazo=?, anteced_anticoagulantes=?,
          anteced_bifosfonatos=?, anteced_ultima_visita=?, anteced_tratam_previos=?,
          anteced_fobia=?, anteced_habitos=?, updated_at=datetime('now')
        WHERE id=?
      `, [
        data.tipo_odontograma, data.anteced_enfermedades, data.anteced_medicacion,
        data.anteced_alergias, data.anteced_embarazo ? 1 : 0, data.anteced_anticoagulantes ? 1 : 0,
        data.anteced_bifosfonatos ? 1 : 0, data.anteced_ultima_visita, data.anteced_tratam_previos,
        data.anteced_fobia ? 1 : 0, data.anteced_habitos, data.id
      ])
      persistDb()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('hco:getConsultas', async (_, hcoId: number) => {
    try {
      const db = getDb()
      const consultas = queryAll(db, `
        SELECT c.*, u.nombre as odontologo_nombre, u.apellido as odontologo_apellido
        FROM consultas c
        JOIN usuarios u ON c.odontologo_id = u.id
        WHERE c.hco_id = ? AND c.activo = 1
        ORDER BY c.fecha DESC, c.created_at DESC
      `, [hcoId])
      return { success: true, data: consultas }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('hco:createConsulta', async (_, data: any) => {
    try {
      const db = getDb()
      const id = run(db, `
        INSERT INTO consultas (hco_id, turno_id, odontologo_id, fecha, motivo, diagnostico,
          procedimiento, piezas_intervenidas, anestesia_tipo, anestesia_dosis, materiales,
          observaciones, es_urgencia, tipo_urgencia)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      `, [
        data.hco_id, data.turno_id || null, data.odontologo_id, data.fecha,
        data.motivo, data.diagnostico || null, data.procedimiento || null,
        data.piezas_intervenidas || null, data.anestesia_tipo || null, data.anestesia_dosis || null,
        data.materiales || null, data.observaciones || null, data.es_urgencia ? 1 : 0, data.tipo_urgencia || null
      ])
      if (data.turno_id) {
        run(db, `UPDATE turnos SET estado='atendido', updated_at=datetime('now') WHERE id=?`, [data.turno_id])
      }
      run(db, `INSERT INTO audit_log (usuario_id, accion, tabla, registro_id) VALUES (?,?,?,?)`,
        [data.odontologo_id, 'CREAR_CONSULTA', 'consultas', id])
      persistDb()
      return { success: true, id }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('hco:updateConsulta', async (_, data: any) => {
    try {
      const db = getDb()
      run(db, `
        UPDATE consultas SET motivo=?, diagnostico=?, procedimiento=?, piezas_intervenidas=?,
          anestesia_tipo=?, anestesia_dosis=?, materiales=?, observaciones=?,
          modificado_por=?, modificado_at=datetime('now'), updated_at=datetime('now')
        WHERE id=?
      `, [
        data.motivo, data.diagnostico, data.procedimiento, data.piezas_intervenidas,
        data.anestesia_tipo, data.anestesia_dosis, data.materiales, data.observaciones,
        data.modificado_por, data.id
      ])
      run(db, `INSERT INTO audit_log (usuario_id, accion, tabla, registro_id, detalle) VALUES (?,?,?,?,?)`,
        [data.modificado_por, 'EDITAR_CONSULTA', 'consultas', data.id, 'Edición de consulta'])
      persistDb()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('hco:getOdontogram', async (_, hcoId: number) => {
    try {
      const db = getDb()
      const states = queryAll(db, `
        SELECT oe.*, u.nombre as odontologo_nombre, u.apellido as odontologo_apellido
        FROM odontograma_estados oe
        LEFT JOIN usuarios u ON oe.odontologo_id = u.id
        WHERE oe.hco_id = ? AND oe.activo = 1
        ORDER BY oe.numero_fdi, oe.fecha DESC
      `, [hcoId])
      return { success: true, data: states }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('hco:updateToothState', async (_, data: any) => {
    try {
      const db = getDb()
      // Validar inmutabilidad física (no se puede tratar un diente ausente o implante a menos que sea un error y se esté revirtiendo)
      const prev = queryOne(db, `SELECT estado FROM odontograma_estados WHERE hco_id=? AND numero_fdi=? AND activo=1`, [data.hco_id, data.numero_fdi])
      if (prev && (prev.estado === 'ausente' || prev.estado === 'implante' || prev.estado === 'extraida')) {
         if (data.estado !== 'ausente' && data.estado !== 'implante' && data.estado !== 'sana') {
            throw new Error(`Inconsistencia física: No se puede aplicar estado '${data.estado}' a un diente previamente marcado como '${prev.estado}'.`)
         }
      }

      run(db, `UPDATE odontograma_estados SET activo=0 WHERE hco_id=? AND numero_fdi=? AND activo=1`,
        [data.hco_id, data.numero_fdi])
      const id = run(db, `
        INSERT INTO odontograma_estados (hco_id, numero_fdi, estado, caras_afectadas, material, notas, odontologo_id)
        VALUES (?,?,?,?,?,?,?)
      `, [data.hco_id, data.numero_fdi, data.estado, data.caras_afectadas || null, data.material || null, data.notas || null, data.odontologo_id])
      run(db, `INSERT INTO audit_log (usuario_id, accion, tabla, registro_id, detalle) VALUES (?,?,?,?,?)`,
        [data.odontologo_id, 'UPDATE_ODONTOGRAMA', 'odontograma_estados', id, `Pieza FDI ${data.numero_fdi}: ${data.estado}`])
      persistDb()
      return { success: true, id }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('hco:getToothHistory', async (_, hcoId: number, fdiNumber: number) => {
    try {
      const db = getDb()
      const history = queryAll(db, `
        SELECT oe.*, u.nombre as odontologo_nombre, u.apellido as odontologo_apellido
        FROM odontograma_estados oe
        LEFT JOIN usuarios u ON oe.odontologo_id = u.id
        WHERE oe.hco_id=? AND oe.numero_fdi=?
        ORDER BY oe.fecha DESC
      `, [hcoId, fdiNumber])
      return { success: true, data: history }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('hco:getImages', async (_, hcoId: number) => {
    try {
      const db = getDb()
      const userDataPath = app.getPath('userData')
      const imagesDir = path.join(userDataPath, 'images')
      const images = queryAll(db, `SELECT * FROM imagenes WHERE hco_id = ? AND activo = 1 ORDER BY fecha DESC`, [hcoId])
        .map((img: any) => ({ ...img, fullPath: path.join(imagesDir, img.ruta_relativa) }))
      return { success: true, data: images }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('hco:openImageDialog', async () => {
    const result = await dialog.showOpenDialog({
      title: 'Seleccionar imagen / radiografía',
      filters: [{ name: 'Imágenes', extensions: ['jpg','jpeg','png','bmp'] }, { name: 'Todos', extensions: ['*'] }],
      properties: ['openFile']
    })
    if (result.canceled || !result.filePaths.length) return { success: false, canceled: true }
    return { success: true, filePath: result.filePaths[0] }
  })

  ipcMain.handle('hco:addImage', async (_, data: any) => {
    try {
      const db = getDb()
      const userDataPath = app.getPath('userData')
      const imagesDir = path.join(userDataPath, 'images')
      if (!fs.existsSync(imagesDir)) fs.mkdirSync(imagesDir, { recursive: true })
      
      // Magic Number Validation (Previene ejecución de binarios ocultos como exe o dll)
      const buffer = Buffer.alloc(4)
      const fd = fs.openSync(data.sourceFilePath, 'r')
      fs.readSync(fd, buffer, 0, 4, null)
      fs.closeSync(fd)
      const hex = buffer.toString('hex').toUpperCase()
      // JPEG: FFD8, PNG: 89504E47, BMP: 424D
      if (!hex.startsWith('FFD8') && !hex.startsWith('89504E47') && !hex.startsWith('424D')) {
        throw new Error('Archivo inválido. Formato no admitido o archivo potencialmente malicioso. Solo se permiten imágenes reales.')
      }

      const ext = path.extname(data.sourceFilePath).toLowerCase()
      const newFilename = `${uuidv4()}${ext}`
      fs.copyFileSync(data.sourceFilePath, path.join(imagesDir, newFilename))
      const stats = fs.statSync(path.join(imagesDir, newFilename))
      const id = run(db, `
        INSERT INTO imagenes (hco_id, nombre_archivo, ruta_relativa, tipo_radio, descripcion, tamano_bytes)
        VALUES (?,?,?,?,?,?)
      `, [data.hco_id, path.basename(data.sourceFilePath), newFilename, data.tipo_radio || 'otro', data.descripcion || null, stats.size])
      persistDb()
      return { success: true, id, filename: newFilename }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('hco:deleteImage', async (_, id: number) => {
    try {
      const db = getDb()
      run(db, `UPDATE imagenes SET activo=0 WHERE id=?`, [id])
      persistDb()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('hco:getPlans', async (_, patientId: number) => {
    try {
      const db = getDb()
      const plans = queryAll(db, `SELECT * FROM planes_tratamiento WHERE paciente_id = ? AND activo = 1 ORDER BY created_at DESC`, [patientId])
      const plansWithItems = plans.map((plan: any) => {
        const items = queryAll(db, `SELECT * FROM plan_items WHERE plan_id = ? ORDER BY orden`, [plan.id])
        return { ...plan, items }
      })
      return { success: true, data: plansWithItems }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('hco:createPlan', async (_, data: any) => {
    try {
      const db = getDb()
      const id = run(db, `INSERT INTO planes_tratamiento (paciente_id, nombre, estado) VALUES (?,?,'activo')`, [data.paciente_id, data.nombre])
      persistDb()
      return { success: true, id }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('hco:createPlanItem', async (_, data: any) => {
    try {
      const db = getDb()
      const id = run(db, `INSERT INTO plan_items (plan_id, pieza_fdi, descripcion, sesiones_estimadas, costo, orden) VALUES (?,?,?,?,?,?)`,
        [data.plan_id, data.pieza_fdi || null, data.descripcion, data.sesiones_estimadas || 1, data.costo || 0, data.orden || 0])
      persistDb()
      return { success: true, id }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('hco:updatePlanItem', async (_, data: any) => {
    try {
      const db = getDb()
      run(db, `UPDATE plan_items SET descripcion=?, sesiones_estimadas=?, costo=?, estado=? WHERE id=?`,
        [data.descripcion, data.sesiones_estimadas, data.costo, data.estado, data.id])
      persistDb()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })
}
