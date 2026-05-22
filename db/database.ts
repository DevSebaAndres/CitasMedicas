/**
 * db/database.ts
 * SQLite database layer using sql.js (pure WebAssembly, no native compilation).
 * Saves DB to disk as binary file after each write operation.
 */

import { app } from 'electron'
import path from 'path'
import fs from 'fs'
import initSqlJs, { Database, SqlJsStatic } from 'sql.js'
import crypto from 'crypto'
import bcrypt from 'bcryptjs'

let db: Database | null = null
let SQL: SqlJsStatic | null = null

const ENCRYPTION_KEY = crypto.createHash('sha256').update('DENTAL_CONSULT_SECURE_KEY_2026_!@#').digest()
const IV_LENGTH = 16

function getDbPath(): string {
  return path.join(app.getPath('userData'), 'dentalconsult.db')
}

function getWasmPath(): string {
  const devPath = path.join(__dirname, '..', 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm')
  const prodPath = path.join(process.resourcesPath, 'sql-wasm.wasm')
  
  if (fs.existsSync(devPath)) return devPath
  if (fs.existsSync(prodPath)) return prodPath
  
  const fallback = path.join(__dirname, '..', '..', 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm')
  return fs.existsSync(fallback) ? fallback : devPath
}

function encrypt(buffer: Buffer): Buffer {
  const iv = crypto.randomBytes(IV_LENGTH)
  const cipher = crypto.createCipheriv('aes-256-gcm', ENCRYPTION_KEY, iv)
  const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()])
  const authTag = cipher.getAuthTag()
  // Store format: IV (16) + AuthTag (16) + Encrypted Data
  return Buffer.concat([iv, authTag, encrypted])
}

function decrypt(buffer: Buffer): Buffer {
  try {
    const iv = buffer.subarray(0, IV_LENGTH)
    const authTag = buffer.subarray(IV_LENGTH, IV_LENGTH + 16)
    const encryptedText = buffer.subarray(IV_LENGTH + 16)
    
    const decipher = crypto.createDecipheriv('aes-256-gcm', ENCRYPTION_KEY, iv)
    decipher.setAuthTag(authTag)
    
    return Buffer.concat([decipher.update(encryptedText), decipher.final()])
  } catch (err) {
    console.error('[DB] Failed to decrypt database. The file might be corrupted or not encrypted.', err)
    // Fallback: try to return raw buffer in case it was an unencrypted old DB
    return buffer
  }
}

export function persistDb(): void {
  if (!db) return
  const data = db.export()
  const buffer = Buffer.from(data)
  const encrypted = encrypt(buffer)
  fs.writeFileSync(getDbPath(), encrypted)
}

export async function initDatabase(): Promise<void> {
  if (db) return

  const wasmPath = getWasmPath()
  SQL = await initSqlJs({ locateFile: () => wasmPath })

  const dbPath = getDbPath()
  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath)
    const decryptedBuffer = decrypt(fileBuffer)
    db = new SQL.Database(decryptedBuffer)
  } else {
    db = new SQL.Database()
  }

  // Enable WAL mode equivalent pragmas for sql.js
  runPragmas()
  createSchema()
  seedData()
  persistDb()
  
  console.log('[DB] Database initialized at:', dbPath)
}

function runPragmas(): void {
  if (!db) return
  db.run('PRAGMA foreign_keys = ON;')
  db.run('PRAGMA journal_mode = MEMORY;')
}

export function getDb(): Database {
  if (!db) throw new Error('Database not initialized. Call initDatabase() first.')
  return db
}

// ─── Schema Creation ──────────────────────────────────────────────────────────
function createSchema(): void {
  if (!db) return
  
  db.run(`
    CREATE TABLE IF NOT EXISTS configuracion (
      clave TEXT PRIMARY KEY,
      valor TEXT,
      updated_at DATETIME DEFAULT (datetime('now'))
    );
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      apellido TEXT NOT NULL,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      rol TEXT NOT NULL CHECK(rol IN ('administrador', 'odontologo', 'recepcionista')),
      matricula TEXT,
      email TEXT,
      activo INTEGER NOT NULL DEFAULT 1,
      ultimo_acceso DATETIME,
      created_at DATETIME DEFAULT (datetime('now')),
      updated_at DATETIME DEFAULT (datetime('now'))
    );
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS obras_sociales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      codigo TEXT,
      telefono TEXT,
      condiciones TEXT,
      coberturas_json TEXT,
      activo INTEGER NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT (datetime('now'))
    );
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS pacientes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      apellido TEXT NOT NULL,
      dni TEXT NOT NULL UNIQUE,
      fecha_nac TEXT NOT NULL,
      sexo TEXT NOT NULL CHECK(sexo IN ('M','F','X')),
      telefono TEXT NOT NULL,
      email TEXT,
      domicilio TEXT,
      ocupacion TEXT,
      contacto_emergencia_nombre TEXT,
      contacto_emergencia_tel TEXT,
      odontologo_id INTEGER REFERENCES usuarios(id),
      alergias TEXT,
      medicacion TEXT,
      condiciones_sistemicas TEXT,
      notas_alerta TEXT,
      activo INTEGER NOT NULL DEFAULT 1,
      fecha_primera_consulta TEXT,
      fecha_ultima_consulta TEXT,
      created_at DATETIME DEFAULT (datetime('now')),
      updated_at DATETIME DEFAULT (datetime('now'))
    );
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS paciente_obras_sociales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      paciente_id INTEGER NOT NULL REFERENCES pacientes(id),
      obra_social_id INTEGER NOT NULL REFERENCES obras_sociales(id),
      numero_afiliado TEXT,
      plan TEXT,
      fecha_vigencia TEXT,
      activo INTEGER NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT (datetime('now'))
    );
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS turnos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      paciente_id INTEGER REFERENCES pacientes(id),
      odontologo_id INTEGER NOT NULL REFERENCES usuarios(id),
      fecha TEXT NOT NULL,
      hora_inicio TEXT NOT NULL,
      hora_fin TEXT NOT NULL,
      duracion_minutos INTEGER NOT NULL DEFAULT 30,
      tipo_consulta TEXT NOT NULL DEFAULT 'control',
      estado TEXT NOT NULL DEFAULT 'pendiente'
        CHECK(estado IN ('pendiente','confirmado','en_sala','atendido','cancelado','no_concurrio')),
      notas TEXT,
      motivo_cancelacion TEXT,
      es_bloqueo INTEGER NOT NULL DEFAULT 0,
      descripcion_bloqueo TEXT,
      creado_por INTEGER REFERENCES usuarios(id),
      modificado_por INTEGER REFERENCES usuarios(id),
      activo INTEGER NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT (datetime('now')),
      updated_at DATETIME DEFAULT (datetime('now'))
    );
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS hco (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      paciente_id INTEGER NOT NULL UNIQUE REFERENCES pacientes(id),
      tipo_odontograma TEXT NOT NULL DEFAULT 'adulto'
        CHECK(tipo_odontograma IN ('adulto','deciduo','mixto')),
      anteced_enfermedades TEXT,
      anteced_medicacion TEXT,
      anteced_alergias TEXT,
      anteced_embarazo INTEGER DEFAULT 0,
      anteced_anticoagulantes INTEGER DEFAULT 0,
      anteced_bifosfonatos INTEGER DEFAULT 0,
      anteced_ultima_visita TEXT,
      anteced_tratam_previos TEXT,
      anteced_fobia INTEGER DEFAULT 0,
      anteced_habitos TEXT,
      fecha_apertura TEXT DEFAULT (date('now')),
      created_at DATETIME DEFAULT (datetime('now')),
      updated_at DATETIME DEFAULT (datetime('now'))
    );
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS odontograma_estados (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hco_id INTEGER NOT NULL REFERENCES hco(id),
      numero_fdi INTEGER NOT NULL,
      estado TEXT NOT NULL DEFAULT 'sana',
      caras_afectadas TEXT,
      material TEXT,
      notas TEXT,
      odontologo_id INTEGER REFERENCES usuarios(id),
      fecha TEXT DEFAULT (date('now')),
      activo INTEGER NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT (datetime('now'))
    );
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS consultas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hco_id INTEGER NOT NULL REFERENCES hco(id),
      turno_id INTEGER REFERENCES turnos(id),
      odontologo_id INTEGER NOT NULL REFERENCES usuarios(id),
      fecha TEXT NOT NULL,
      motivo TEXT NOT NULL,
      diagnostico TEXT,
      procedimiento TEXT,
      piezas_intervenidas TEXT,
      anestesia_tipo TEXT,
      anestesia_dosis TEXT,
      materiales TEXT,
      observaciones TEXT,
      es_urgencia INTEGER DEFAULT 0,
      tipo_urgencia TEXT,
      plan_item_id INTEGER,
      modificado_por INTEGER REFERENCES usuarios(id),
      modificado_at DATETIME,
      activo INTEGER NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT (datetime('now')),
      updated_at DATETIME DEFAULT (datetime('now'))
    );
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS imagenes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hco_id INTEGER NOT NULL REFERENCES hco(id),
      nombre_archivo TEXT NOT NULL,
      ruta_relativa TEXT NOT NULL,
      tipo_radio TEXT NOT NULL DEFAULT 'otro',
      piezas_involucradas TEXT,
      descripcion TEXT,
      fecha TEXT DEFAULT (date('now')),
      mime_type TEXT,
      tamano_bytes INTEGER,
      activo INTEGER NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT (datetime('now'))
    );
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS planes_tratamiento (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      paciente_id INTEGER NOT NULL REFERENCES pacientes(id),
      nombre TEXT NOT NULL,
      estado TEXT NOT NULL DEFAULT 'activo'
        CHECK(estado IN ('activo','completado','archivado','abandonado')),
      fecha_inicio TEXT DEFAULT (date('now')),
      fecha_fin TEXT,
      observaciones TEXT,
      activo INTEGER NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT (datetime('now')),
      updated_at DATETIME DEFAULT (datetime('now'))
    );
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS plan_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plan_id INTEGER NOT NULL REFERENCES planes_tratamiento(id),
      pieza_fdi INTEGER,
      descripcion TEXT NOT NULL,
      sesiones_estimadas INTEGER NOT NULL DEFAULT 1,
      sesiones_realizadas INTEGER NOT NULL DEFAULT 0,
      costo REAL NOT NULL DEFAULT 0,
      estado TEXT NOT NULL DEFAULT 'pendiente'
        CHECK(estado IN ('pendiente','en_curso','completado','cancelado')),
      orden INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT (datetime('now'))
    );
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS sesiones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plan_item_id INTEGER NOT NULL REFERENCES plan_items(id),
      odontologo_id INTEGER REFERENCES usuarios(id),
      fecha TEXT DEFAULT (date('now')),
      descripcion TEXT,
      completada INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT (datetime('now'))
    );
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS presupuestos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      paciente_id INTEGER NOT NULL REFERENCES pacientes(id),
      plan_id INTEGER REFERENCES planes_tratamiento(id),
      odontologo_id INTEGER NOT NULL REFERENCES usuarios(id),
      fecha TEXT DEFAULT (date('now')),
      vigencia_dias INTEGER NOT NULL DEFAULT 30,
      total REAL NOT NULL DEFAULT 0,
      estado TEXT NOT NULL DEFAULT 'emitido'
        CHECK(estado IN ('emitido','aceptado','rechazado','vencido')),
      obra_social_id INTEGER REFERENCES obras_sociales(id),
      monto_obra_social REAL DEFAULT 0,
      observaciones TEXT,
      activo INTEGER NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT (datetime('now')),
      updated_at DATETIME DEFAULT (datetime('now'))
    );
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS presupuesto_lineas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      presupuesto_id INTEGER NOT NULL REFERENCES presupuestos(id),
      plan_item_id INTEGER REFERENCES plan_items(id),
      descripcion TEXT NOT NULL,
      pieza_fdi INTEGER,
      cantidad INTEGER NOT NULL DEFAULT 1,
      costo_unitario REAL NOT NULL DEFAULT 0,
      subtotal REAL NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT (datetime('now'))
    );
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS pagos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      presupuesto_id INTEGER NOT NULL REFERENCES presupuestos(id),
      paciente_id INTEGER NOT NULL REFERENCES pacientes(id),
      fecha TEXT DEFAULT (date('now')),
      monto REAL NOT NULL,
      medio TEXT NOT NULL DEFAULT 'efectivo'
        CHECK(medio IN ('efectivo','transferencia','otro')),
      comprobante TEXT,
      notas TEXT,
      registrado_por INTEGER REFERENCES usuarios(id),
      created_at DATETIME DEFAULT (datetime('now'))
    );
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS aranceles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      codigo TEXT NOT NULL UNIQUE,
      descripcion TEXT NOT NULL,
      costo REAL NOT NULL DEFAULT 0,
      categoria TEXT NOT NULL DEFAULT 'General',
      activo INTEGER NOT NULL DEFAULT 1,
      updated_at DATETIME DEFAULT (datetime('now'))
    );
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER REFERENCES usuarios(id),
      accion TEXT NOT NULL,
      tabla TEXT,
      registro_id INTEGER,
      detalle TEXT,
      ip TEXT,
      created_at DATETIME DEFAULT (datetime('now'))
    );
  `)
}

// ─── Seed Data ────────────────────────────────────────────────────────────────
function seedData(): void {
  if (!db) return

  // Check if already seeded
  const result = db.exec("SELECT COUNT(*) as c FROM usuarios")
  const count = result[0]?.values[0]?.[0] as number
  if (count > 0) return

  console.log('[DB] Seeding initial data...')

  const adminHash = bcrypt.hashSync('admin123', 10)
  const docHash = bcrypt.hashSync('dental123', 10)
  const recepHash = ''

  db.run(`INSERT INTO usuarios (nombre, apellido, username, password_hash, rol) VALUES (?,?,?,?,?)`,
    ['Admin', 'Sistema', 'admin', adminHash, 'administrador'])
  db.run(`INSERT INTO usuarios (nombre, apellido, username, password_hash, rol, matricula) VALUES (?,?,?,?,?,?)`,
    ['María Inés', 'Soria', 'dra.soria', docHash, 'odontologo', 'MN 12345'])
  db.run(`INSERT INTO usuarios (nombre, apellido, username, password_hash, rol) VALUES (?,?,?,?,?)`,
    ['Recepción', 'Principal', 'Recepcion', recepHash, 'recepcionista'])

  // Config
  db.run(`INSERT INTO configuracion (clave, valor) VALUES (?, ?)`, ['consultorio_nombre', 'Consultorio Odontológico'])
  db.run(`INSERT INTO configuracion (clave, valor) VALUES (?, ?)`, ['version_db', '1'])

  // Seed aranceles
  const aranceles = [
    ['P001', 'Consulta y diagnóstico', 3500, 'Diagnóstico'],
    ['P002', 'Radiografía periapical', 2500, 'Diagnóstico'],
    ['P003', 'Radiografía panorámica', 6000, 'Diagnóstico'],
    ['E001', 'Extracción simple', 12000, 'Cirugía'],
    ['E002', 'Extracción compleja', 22000, 'Cirugía'],
    ['E003', 'Extracción muela del juicio', 35000, 'Cirugía'],
    ['R001', 'Restauración compuesto 1 cara', 9000, 'Restauraciones'],
    ['R002', 'Restauración compuesto 2 caras', 12000, 'Restauraciones'],
    ['R003', 'Restauración compuesto 3 caras', 15000, 'Restauraciones'],
    ['R004', 'Amalgama', 8000, 'Restauraciones'],
    ['EN001', 'Endodoncia monorradicular', 55000, 'Endodoncia'],
    ['EN002', 'Endodoncia birradicular', 70000, 'Endodoncia'],
    ['EN003', 'Endodoncia multirradicular', 85000, 'Endodoncia'],
    ['PR001', 'Corona de porcelana', 120000, 'Prótesis'],
    ['PR002', 'Prótesis parcial removible', 180000, 'Prótesis'],
    ['OR001', 'Consulta ortodoncia', 5000, 'Ortodoncia'],
    ['OR002', 'Brackets metálicos (juego completo)', 350000, 'Ortodoncia'],
    ['PER001', 'Raspaje y alisado radicular (x sextante)', 15000, 'Periodoncia'],
    ['PER002', 'Profilaxis y pulido', 8000, 'Periodoncia'],
    ['IMPL001', 'Implante dental (fixture)', 450000, 'Implantología'],
  ]

  for (const [codigo, desc, costo, cat] of aranceles) {
    db.run(`INSERT INTO aranceles (codigo, descripcion, costo, categoria) VALUES (?,?,?,?)`, [codigo, desc, costo, cat])
  }

  // Demo patients
  db.run(`INSERT INTO pacientes (nombre, apellido, dni, fecha_nac, sexo, telefono, email, odontologo_id) VALUES (?,?,?,?,?,?,?,?)`,
    ['Juan Carlos', 'Martínez', '28541236', '1985-03-15', 'M', '011 4523-8791', 'jcmartinez@mail.com', 2])
  db.run(`INSERT INTO pacientes (nombre, apellido, dni, fecha_nac, sexo, telefono, alergias, odontologo_id) VALUES (?,?,?,?,?,?,?,?)`,
    ['Ana Sofía', 'Fernández', '35128741', '1995-07-22', 'F', '011 5841-3256', 'Penicilina', 2])
  db.run(`INSERT INTO pacientes (nombre, apellido, dni, fecha_nac, sexo, telefono, odontologo_id) VALUES (?,?,?,?,?,?,?)`,
    ['Roberto', 'Silva', '20874563', '1970-11-08', 'M', '011 6321-9874', 3])

  console.log('[DB] Seed data inserted successfully.')
}
