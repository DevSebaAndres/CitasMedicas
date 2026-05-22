import { ipcMain } from 'electron'
import { getDb, persistDb } from '../../db/database'
import { queryAll, queryOne, run } from '../../db/sqljs-helpers'

export function registerAgendaHandlers(): void {
  ipcMain.handle('agenda:getWeek', async (_, startDate: string, endDate: string) => {
    try {
      const db = getDb()
      const turnos = queryAll(db, `
        SELECT t.*,
          p.nombre as paciente_nombre, p.apellido as paciente_apellido, p.telefono as paciente_telefono,
          u.nombre as odontologo_nombre, u.apellido as odontologo_apellido
        FROM turnos t
        LEFT JOIN pacientes p ON t.paciente_id = p.id
        JOIN usuarios u ON t.odontologo_id = u.id
        WHERE t.fecha BETWEEN ? AND ? AND t.activo = 1
        ORDER BY t.fecha, t.hora_inicio
      `, [startDate, endDate])
      return { success: true, data: turnos }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('agenda:getDay', async (_, date: string) => {
    try {
      const db = getDb()
      const turnos = queryAll(db, `
        SELECT t.*,
          p.nombre as paciente_nombre, p.apellido as paciente_apellido,
          u.nombre as odontologo_nombre, u.apellido as odontologo_apellido
        FROM turnos t
        LEFT JOIN pacientes p ON t.paciente_id = p.id
        JOIN usuarios u ON t.odontologo_id = u.id
        WHERE t.fecha = ? AND t.activo = 1
        ORDER BY t.hora_inicio
      `, [date])
      return { success: true, data: turnos }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('agenda:create', async (_, data: any) => {
    try {
      const db = getDb()
      // Check overlap
      const overlap = queryOne(db, `
        SELECT id FROM turnos
        WHERE odontologo_id = ? AND fecha = ? AND activo = 1 AND estado NOT IN ('cancelado','no_concurrio')
          AND NOT (hora_fin <= ? OR hora_inicio >= ?)
      `, [data.odontologo_id, data.fecha, data.hora_inicio, data.hora_fin])
      if (overlap) return { success: false, error: 'Ya existe un turno en ese horario para el odontólogo seleccionado' }

      const id = run(db, `
        INSERT INTO turnos (paciente_id, odontologo_id, fecha, hora_inicio, hora_fin, duracion_minutos,
          tipo_consulta, estado, notas, es_bloqueo, creado_por)
        VALUES (?,?,?,?,?,?,?,?,?,?,?)
      `, [
        data.paciente_id || null, data.odontologo_id, data.fecha,
        data.hora_inicio, data.hora_fin, data.duracion || 30,
        data.tipo_consulta || 'control', data.estado || 'pendiente',
        data.notas || null, data.es_bloqueo || 0, data.creado_por || null
      ])
      persistDb()
      return { success: true, id }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('agenda:update', async (_, data: any) => {
    try {
      const db = getDb()
      run(db, `
        UPDATE turnos SET
          paciente_id=?, odontologo_id=?, fecha=?, hora_inicio=?, hora_fin=?,
          duracion_minutos=?, tipo_consulta=?, estado=?, notas=?, modificado_por=?, updated_at=datetime('now')
        WHERE id=?
      `, [
        data.paciente_id || null, data.odontologo_id, data.fecha, data.hora_inicio, data.hora_fin,
        data.duracion || 30, data.tipo_consulta, data.estado, data.notas || null,
        data.modificado_por || null, data.id
      ])
      persistDb()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('agenda:cancel', async (_, data: any) => {
    try {
      const db = getDb()
      run(db, `UPDATE turnos SET estado='cancelado', motivo_cancelacion=?, modificado_por=?, updated_at=datetime('now') WHERE id=?`,
        [data.motivo || null, data.modificado_por || null, data.id])
      persistDb()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('agenda:updateStatus', async (_, data: any) => {
    try {
      const db = getDb()
      run(db, `UPDATE turnos SET estado=?, updated_at=datetime('now') WHERE id=?`, [data.estado, data.id])
      persistDb()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('agenda:blockTime', async (_, data: any) => {
    try {
      const db = getDb()
      const id = run(db, `
        INSERT INTO turnos (odontologo_id, fecha, hora_inicio, hora_fin, duracion_minutos, es_bloqueo, descripcion_bloqueo, estado, creado_por)
        VALUES (?,?,?,?,?,1,?,'pendiente',?)
      `, [data.odontologo_id, data.fecha, data.hora_inicio, data.hora_fin, data.duracion || 60, data.descripcion || 'Bloqueado', data.creado_por || null])
      persistDb()
      return { success: true, id }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('agenda:getTodaySummary', async (_, clientDateStr?: string) => {
    try {
      const db = getDb()
      const today = clientDateStr || new Date().toISOString().split('T')[0]
      const turnos = queryAll(db, `
        SELECT t.*,
          p.nombre as paciente_nombre, p.apellido as paciente_apellido,
          u.nombre as odontologo_nombre, u.apellido as odontologo_apellido
        FROM turnos t
        LEFT JOIN pacientes p ON t.paciente_id = p.id
        JOIN usuarios u ON t.odontologo_id = u.id
        WHERE t.fecha = ? AND t.activo = 1 AND t.es_bloqueo = 0
        ORDER BY t.hora_inicio
      `, [today])

      const stats = {
        total: turnos.length,
        confirmados: turnos.filter((t: any) => t.estado === 'confirmado').length,
        atendidos: turnos.filter((t: any) => t.estado === 'atendido').length,
        cancelados: turnos.filter((t: any) => t.estado === 'cancelado').length,
        en_sala: turnos.filter((t: any) => t.estado === 'en_sala').length,
      }

      return { success: true, data: { turnos, stats } }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })
}
