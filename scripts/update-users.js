const { app } = require('electron');
const path = require('path');
const fs = require('fs');
const initSqlJs = require('sql.js');
const crypto = require('crypto');

app.name = 'dental-consult-pro';
app.setPath('userData', path.join(app.getPath('appData'), 'dental-consult-pro'));

app.whenReady().then(async () => {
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

  function encrypt(buffer) {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv('aes-256-gcm', ENCRYPTION_KEY, iv);
    const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return Buffer.concat([iv, authTag, encrypted]);
  }

  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    const decryptedBuffer = decrypt(fileBuffer);
    const db = new SQL.Database(decryptedBuffer);

    db.run("UPDATE usuarios SET nombre='María Inés', apellido='Soria', username='dra.soria' WHERE username='dra.gonzalez'");
    db.run("UPDATE usuarios SET nombre='Recepción', apellido='Principal', username='Recepcion', password_hash='' WHERE username='recepcion'");

    const newBuffer = Buffer.from(db.export());
    const newEncrypted = encrypt(newBuffer);
    fs.writeFileSync(dbPath, newEncrypted);

    console.log("Usuarios actualizados correctamente en DB existente.");
  }
  
  app.quit();
});
