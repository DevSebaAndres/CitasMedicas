import { ipcMain } from 'electron'
import { getDb, persistDb } from '../../db/database'
import { queryAll, run } from '../../db/sqljs-helpers'

export function registerInsuranceHandlers(): void {
  ipcMain.handle('insurance:getAll', async () => {
    try {
      const db = getDb()
      const data = queryAll(db, `SELECT * FROM obras_sociales WHERE activo=1 ORDER BY nombre`)
      return { success: true, data }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('insurance:create', async (_, data: any) => {
    try {
      const db = getDb()
      const id = run(db, `INSERT INTO obras_sociales (nombre, codigo, telefono, condiciones) VALUES (?,?,?,?)`,
        [data.nombre, data.codigo || null, data.telefono || null, data.condiciones || null])
      persistDb()
      return { success: true, id }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('insurance:update', async (_, data: any) => {
    try {
      const db = getDb()
      run(db, `UPDATE obras_sociales SET nombre=?, codigo=?, telefono=?, condiciones=? WHERE id=?`,
        [data.nombre, data.codigo || null, data.telefono || null, data.condiciones || null, data.id])
      persistDb()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('insurance:delete', async (_, id: number) => {
    try {
      const db = getDb()
      run(db, `UPDATE obras_sociales SET activo=0 WHERE id=?`, [id])
      persistDb()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })
}
