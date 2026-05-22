import { ipcMain } from 'electron'
import { getDb, persistDb } from '../../db/database'
import { queryAll, queryOne, run } from '../../db/sqljs-helpers'
import bcrypt from 'bcryptjs'

export function registerAuthHandlers(): void {
  ipcMain.handle('auth:login', async (_, { username, password }: { username: string; password: string }) => {
    try {
      const db = getDb()
      const user = queryOne(db, `SELECT * FROM usuarios WHERE username = ? AND activo = 1`, [username])
      if (!user) return { success: false, error: 'Usuario no encontrado' }

      let match = false
      if (user.password_hash === '') {
        match = (password === '')
      } else {
        match = await bcrypt.compare(password, user.password_hash as string)
      }
      
      if (!match) return { success: false, error: 'Contraseña incorrecta' }

      run(db, `UPDATE usuarios SET ultimo_acceso = datetime('now') WHERE id = ?`, [user.id])
      persistDb()

      const { password_hash, ...safeUser } = user
      return { success: true, user: safeUser }
    } catch (err: any) {
      console.error('[Auth] Login error:', err)
      return { success: false, error: 'Error interno del servidor' }
    }
  })

  ipcMain.handle('auth:logout', async () => {
    return { success: true }
  })

  ipcMain.handle('auth:getUsers', async () => {
    try {
      const db = getDb()
      const users = queryAll(db, `SELECT id, nombre, apellido, username, rol, matricula, email, activo, ultimo_acceso FROM usuarios ORDER BY apellido, nombre`)
      return { success: true, data: users }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('auth:createUser', async (_, data: any) => {
    try {
      const db = getDb()
      const hash = await bcrypt.hash(data.password, 10)
      const id = run(db, `INSERT INTO usuarios (nombre, apellido, username, password_hash, rol, matricula, email) VALUES (?,?,?,?,?,?,?)`,
        [data.nombre, data.apellido, data.username, hash, data.rol, data.matricula || null, data.email || null])
      persistDb()
      return { success: true, id }
    } catch (err: any) {
      if ((err.message as string)?.includes('UNIQUE')) return { success: false, error: 'El nombre de usuario ya existe' }
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('auth:updateUser', async (_, data: any) => {
    try {
      const db = getDb()
      if (data.password) {
        const hash = await bcrypt.hash(data.password, 10)
        run(db, `UPDATE usuarios SET nombre=?, apellido=?, username=?, password_hash=?, rol=?, matricula=?, email=?, activo=?, updated_at=datetime('now') WHERE id=?`,
          [data.nombre, data.apellido, data.username, hash, data.rol, data.matricula || null, data.email || null, data.activo ?? 1, data.id])
      } else {
        run(db, `UPDATE usuarios SET nombre=?, apellido=?, username=?, rol=?, matricula=?, email=?, activo=?, updated_at=datetime('now') WHERE id=?`,
          [data.nombre, data.apellido, data.username, data.rol, data.matricula || null, data.email || null, data.activo ?? 1, data.id])
      }
      persistDb()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('auth:changePassword', async (_, data: any) => {
    try {
      const db = getDb()
      const user = queryOne(db, `SELECT password_hash FROM usuarios WHERE id = ?`, [data.id])
      if (!user) return { success: false, error: 'Usuario no encontrado' }
      const match = await bcrypt.compare(data.currentPassword, user.password_hash as string)
      if (!match) return { success: false, error: 'Contraseña actual incorrecta' }
      const hash = await bcrypt.hash(data.newPassword, 10)
      run(db, `UPDATE usuarios SET password_hash=? WHERE id=?`, [hash, data.id])
      persistDb()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })
}
