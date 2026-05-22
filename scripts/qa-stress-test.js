const { app } = require('electron');
const path = require('path');
const fs = require('fs');
const initSqlJs = require('sql.js');
const crypto = require('crypto');

app.name = 'dental-consult-pro';
app.setPath('userData', path.join(app.getPath('appData'), 'dental-consult-pro'));

app.whenReady().then(async () => {
  console.log("=== INICIANDO QA STRESS TEST (15,000 PACIENTES) ===");
  
  const wasmPath = path.join(__dirname, '..', 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm');
  const SQL = await initSqlJs({ locateFile: () => wasmPath });
  
  const userDataPath = app.getPath('userData');
  const dbPath = path.join(userDataPath, 'dentalconsult.db');
  
  const ENCRYPTION_KEY = crypto.createHash('sha256').update('DENTAL_CONSULT_SECURE_KEY_2026_!@#').digest();
  const IV_LENGTH = 16;
  
  function decrypt(buffer) {
    try {
      const iv = buffer.subarray(0, IV_LENGTH);
      const authTag = buffer.subarray(IV_LENGTH, IV_LENGTH + 16);
      const encryptedText = buffer.subarray(IV_LENGTH + 16);
      const decipher = crypto.createDecipheriv('aes-256-gcm', ENCRYPTION_KEY, iv);
      decipher.setAuthTag(authTag);
      return Buffer.concat([decipher.update(encryptedText), decipher.final()]);
    } catch (err) {
      return buffer;
    }
  }

  let db;
  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    const decryptedBuffer = decrypt(fileBuffer);
    db = new SQL.Database(decryptedBuffer);
  } else {
    console.error("No se encontró la base de datos.");
    app.quit();
    return;
  }

  console.log("-> Base de datos descifrada y cargada en memoria RAM.");
  
  // 1. Stress Test: Insertar 15,000 pacientes
  console.log("-> Inyectando 15,000 pacientes falsos...");
  db.run("BEGIN TRANSACTION;");
  
  const stmt = db.prepare(`INSERT INTO pacientes (nombre, apellido, dni, fecha_nac, sexo, telefono, odontologo_id) VALUES (?,?,?,?,?,?,?)`);
  
  for (let i = 0; i < 15000; i++) {
    stmt.run([
      `PacienteFalso_${i}`,
      `Apellido_${i}`,
      `900000${i}`,
      '1990-01-01',
      'M',
      '011 555-5555',
      2
    ]);
  }
  stmt.free();
  db.run("COMMIT;");
  
  console.log("-> Inyección finalizada.");
  
  // 2. Probar latencia de búsqueda (getAll / Search)
  console.log("-> Ejecutando consulta de getAll (Simulación de listado/búsqueda en UI)...");
  const startTime = Date.now();
  
  const queryResult = db.exec(`
    SELECT p.*, o.nombre as os_nombre, u.nombre as doc_nombre, u.apellido as doc_apellido
    FROM pacientes p
    LEFT JOIN paciente_obras_sociales pos ON p.id = pos.paciente_id AND pos.activo = 1
    LEFT JOIN obras_sociales o ON pos.obra_social_id = o.id
    LEFT JOIN usuarios u ON p.odontologo_id = u.id
    WHERE p.activo = 1
    ORDER BY p.apellido, p.nombre
  `);
  
  const endTime = Date.now();
  const latency = endTime - startTime;
  
  let rowsReturned = 0;
  if (queryResult.length > 0) {
    rowsReturned = queryResult[0].values.length;
  }
  
  console.log(`-> Resultado: ${rowsReturned} pacientes devueltos.`);
  console.log(`-> LATENCIA DE CONSULTA (SQLite RAM): ${latency}ms`);
  
  if (latency > 500) {
    console.log("❌ REPROBADO: La latencia supera el requerimiento no funcional de rendimiento (RNF).");
  } else {
    console.log("✅ APROBADO: El sistema maneja +15k registros simultáneos sin congelar el hilo principal.");
  }
  
  app.quit();
});
