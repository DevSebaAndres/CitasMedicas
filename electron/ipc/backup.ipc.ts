import { ipcMain, dialog, shell } from 'electron'
import { getDb, persistDb } from '../../db/database'
import { queryAll, queryOne, run } from '../../db/sqljs-helpers'
import { app } from 'electron'
import path from 'path'
import fs from 'fs'
import AdmZip from 'adm-zip'

export function registerBackupHandlers(): void {
  ipcMain.handle('backup:create', async () => {
    try {
      const db = getDb()
      const userDataPath = app.getPath('userData')

      const configRow = queryOne(db, `SELECT valor FROM configuracion WHERE clave='backup_carpeta'`)
      let backupFolder = configRow?.valor as string | undefined

      if (!backupFolder) {
        const result = await dialog.showOpenDialog({
          title: 'Seleccionar carpeta para respaldo',
          properties: ['openDirectory', 'createDirectory']
        })
        if (result.canceled) return { success: false, error: 'Cancelado por el usuario' }
        backupFolder = result.filePaths[0]
        run(db, `INSERT OR REPLACE INTO configuracion (clave, valor) VALUES ('backup_carpeta', ?)`, [backupFolder])
      }

      // First persist latest DB state to disk
      persistDb()

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
      const backupFileName = `DentalConsult_backup_${timestamp}.zip`
      const backupPath = path.join(backupFolder, backupFileName)

      const zip = new AdmZip()
      const dbPath = path.join(userDataPath, 'dentalconsult.db')
      if (fs.existsSync(dbPath)) {
        zip.addLocalFile(dbPath)
      }
      const imagesDir = path.join(userDataPath, 'images')
      if (fs.existsSync(imagesDir)) {
        zip.addLocalFolder(imagesDir, 'images')
      }
      zip.writeZip(backupPath)

      run(db, `INSERT OR REPLACE INTO configuracion (clave, valor) VALUES ('ultimo_backup', ?)`, [new Date().toISOString()])
      persistDb()

      // Rotate: keep last 14
      const files = fs.readdirSync(backupFolder)
        .filter((f: string) => f.startsWith('DentalConsult_backup_') && f.endsWith('.zip'))
        .sort().reverse()
      if (files.length > 14) {
        files.slice(14).forEach((f: string) => {
          try { fs.unlinkSync(path.join(backupFolder!, f)) } catch { /* ignore */ }
        })
      }

      return { success: true, path: backupPath, filename: backupFileName }
    } catch (err: any) {
      console.error('Backup error:', err)
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('backup:getLastDate', async () => {
    try {
      const db = getDb()
      const record = queryOne(db, `SELECT valor FROM configuracion WHERE clave='ultimo_backup'`)
      return { success: true, date: record?.valor || null }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('backup:getList', async () => {
    try {
      const db = getDb()
      const config = queryOne(db, `SELECT valor FROM configuracion WHERE clave='backup_carpeta'`)
      const backupFolder = config?.valor as string | undefined
      if (!backupFolder || !fs.existsSync(backupFolder)) return { success: true, data: [] }
      const files = fs.readdirSync(backupFolder)
        .filter((f: string) => f.startsWith('DentalConsult_backup_') && f.endsWith('.zip'))
        .sort().reverse()
        .map((f: string) => {
          const stat = fs.statSync(path.join(backupFolder, f))
          return { name: f, size: stat.size, mtime: stat.mtime.toISOString(), path: path.join(backupFolder, f) }
        })
      return { success: true, data: files }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('backup:restore', async () => {
    return { success: false, error: 'La restauración debe hacerse manualmente. Contacte al administrador.' }
  })

  ipcMain.handle('shell:openPath', async (_, filePath: string) => {
    if (fs.existsSync(filePath)) {
      await shell.openPath(filePath)
    } else {
      // If it's a dir that doesn't exist, open parent
      await shell.openPath(path.dirname(filePath))
    }
    return { success: true }
  })
}
