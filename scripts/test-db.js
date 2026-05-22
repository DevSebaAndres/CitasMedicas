const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');
const crypto = require('crypto');
const { app } = require('electron');

app.setPath('userData', path.join(app.getPath('appData'), 'dental-consult-pro'));

app.whenReady().then(async () => {
  const dbPath = path.join(app.getPath('userData'), 'dentalconsult.db');
  console.log('Testing DB at:', dbPath);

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
      console.error('Decryption error:', err);
      return buffer;
    }
  }

  const fileBuffer = fs.readFileSync(dbPath);
  console.log('File size:', fileBuffer.length);
  const decryptedBuffer = decrypt(fileBuffer);
  console.log('Decrypted size:', decryptedBuffer.length);

  const wasmPath = path.join(__dirname, '..', 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm');
  const SQL = await initSqlJs({ locateFile: () => wasmPath });

  try {
    const db = new SQL.Database(decryptedBuffer);
    console.log('Database opened successfully!');
    db.run('PRAGMA foreign_keys = ON;');
    console.log('Pragmas ran successfully!');
    const users = db.exec('SELECT username FROM usuarios');
    console.log(JSON.stringify(users));
  } catch (err) {
    console.error('Failed to open database:', err);
  }
  app.quit();
});
