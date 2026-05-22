process.env.TZ = 'America/Argentina/Buenos_Aires'

import { app, BrowserWindow } from 'electron'
import path from 'path'
import { initDatabase } from '../db/database'
import { registerAuthHandlers } from './ipc/auth.ipc'
import { registerPatientHandlers } from './ipc/patients.ipc'
import { registerAgendaHandlers } from './ipc/agenda.ipc'
import { registerHCOHandlers } from './ipc/hco.ipc'
import { registerBudgetHandlers } from './ipc/budgets.ipc'
import { registerInsuranceHandlers } from './ipc/insurance.ipc'
import { registerBackupHandlers } from './ipc/backup.ipc'

let mainWindow: BrowserWindow | null = null

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged

async function createWindow(): Promise<void> {
  // Initialize database first (async with sql.js)
  await initDatabase()

  // Register all IPC handlers
  registerAuthHandlers()
  registerPatientHandlers()
  registerAgendaHandlers()
  registerHCOHandlers()
  registerBudgetHandlers()
  registerInsuranceHandlers()
  registerBackupHandlers()

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 650,
    title: 'DentalConsult Pro',
    icon: path.join(__dirname, '..', 'public', 'assets', 'logo.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
    backgroundColor: '#f5f7fa',
    show: false,
    titleBarStyle: 'default',
  })

  // Load the correct URL
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
    mainWindow?.focus()
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

app.whenReady().then(async () => {
  await createWindow()

  app.on('activate', async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      await createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// Prevent new window creation
app.on('web-contents-created', (_, contents) => {
  contents.setWindowOpenHandler(() => ({ action: 'deny' }))
})
