# Plan de Pruebas Maestro y Remediación (QA Audit)

Este plan documenta la estrategia para ejecutar la auditoría de QA estipulada en la regla `controlqa.md`, identificar los fallos en la línea base actual y proponer las correcciones arquitectónicas necesarias antes de la liberación a producción.

## 1. Análisis de Estado Actual (Resultados Preliminares de QA)

Basado en la revisión estática del código bajo los parámetros de estrés solicitados, hemos encontrado que el sistema pasa exitosamente la mayoría de las validaciones de robustez (ej. prevención de SQL Injection mediante consultas parametrizadas en `sqljs-helpers.ts`, bloqueo de sobrepagos en presupuestos y persistencia de turnos ante borrado lógico de pacientes). Sin embargo, **falla en puntos críticos de seguridad y lógica clínica**:

### 🔴 Vulnerabilidades Críticas Detectadas (Fallo de QA)
1. **Cifrado de Base de Datos (Módulo 1):** Actualmente, `database.ts` utiliza `sql.js` estándar exportando el binario en texto plano. Esto vulnera el requerimiento de cifrado AES-256. *Cualquier usuario podría abrir `dentalconsult.db` y leer las historias clínicas.*
2. **Persistencia Insegura de Sesión (Módulo 1):** Zustand está configurado con `persist` usando el almacenamiento por defecto (`localStorage`). Si se fuerza el cierre de la app (Kill Process), la sesión queda viva indefinidamente.
3. **Inmutabilidad Clínica (Módulo 4):** El IPC `updateToothState` no valida el historial físico del diente. Permite marcar como "Caries" un diente que en una sesión anterior fue marcado como "Ausente" o "Extraído".
4. **Validación de Archivos Binarios (Módulo 4):** `hco:addImage` confía ciegamente en la extensión del archivo (`path.extname`). Un archivo malicioso `virus.exe` renombrado a `foto.jpg` se guardará en el sistema.
5. **Protección de Rutas en Frontend (Módulo 1):** No hay un guardián de rutas estricto en React que expulse a un "Recepcionista" si intenta navegar forzadamente a la URL `/pacientes/:id/hco`.

---

## 2. Plan de Remediación (Propuesta de Cambios)

Para que el sistema pase el Plan de Pruebas Maestro, implementaremos las siguientes soluciones:

### A. Seguridad y Cifrado (Prioridad Alta)
- **Implementar Cifrado AES-256 en SQLite:** Ya que no podemos compilar extensiones nativas (SQLCipher en C++), utilizaremos el módulo nativo `crypto` de Node.js en el proceso principal (`database.ts`) para cifrar/descifrar el buffer binario de `sql.js` en memoria ANTES de escribirlo a disco.
- **Cambiar Zustand a SessionStorage:** Modificaremos `authStore.ts` para usar `createJSONStorage(() => sessionStorage)` garantizando que al cerrar la aplicación (volátil) la sesión muera.
- **Rutas Protegidas (Frontend):** Envolveremos las rutas sensibles (`<Route path="/pacientes/:id/hco">` y `<Route path="/configuracion">`) en un componente `<ProtectedRoute allowedRoles={['administrador', 'odontologo']} />`.

### B. Lógica de Negocio Clínica
- **Bloqueo Físico en Odontograma:** En `hco.ipc.ts`, agregaremos una consulta antes de insertar un nuevo estado: `SELECT estado FROM odontograma_estados WHERE numero_fdi = ? ORDER BY fecha DESC LIMIT 1`. Si el estado previo es `ausente` o `implante`, se bloqueará la operación con un error de lógica de negocio.
- **Validación MIME de Binarios (Magic Numbers):** En `hco:addImage`, leeremos los primeros bytes (Magic Headers) del archivo usando `fs.openSync` para garantizar que sea un formato de imagen real (JPEG: `FF D8`, PNG: `89 50 4E 47`, etc.) rechazando ejecutables camuflados.

### C. Pruebas de Estrés
- Crearemos un script automatizado `scripts/qa-stress-test.js` que inyectará 15,000 pacientes falsos directamente en la base de datos cifrada y medirá la latencia del `getAll` IPC handler para garantizar que responda en menos de 300ms (cumplimiento de RNF).

## 3. User Review Required

> [!WARNING]
> **Aprobación de Cifrado Híbrido:**
> Para cumplir con la restricción de entorno (sin compiladores C++ para SQLCipher), cifraré el archivo `.db` entero en disco usando `aes-256-gcm` a través del módulo `crypto` nativo de Node.js. Al abrir la app, se descifra en la RAM y `sql.js` opera en memoria pura (alta velocidad). ¿Estás de acuerdo con este enfoque de seguridad arquitectónica para el entorno 100% offline?

Por favor, aprueba este plan para proceder inmediatamente con la escritura de las correcciones y la ejecución del script de estrés.
