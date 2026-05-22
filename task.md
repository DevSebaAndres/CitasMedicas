# DentalConsult Pro — Task Tracker

## FASE 4 — QA Audit y Remediación (Master Test Plan)

- `[/]` **A. Seguridad y Cifrado**
  - `[ ]` Implementar Cifrado AES-256 en `database.ts` (crypto)
  - `[ ]` Migrar Zustand persist a `sessionStorage`
  - `[ ]` Implementar `<ProtectedRoute>` en el Frontend (React Router) para proteger rutas sensibles (HCO, Settings)
- `[ ]` **B. Lógica de Negocio Clínica**
  - `[ ]` Validar inmutabilidad física en Odontograma (`hco.ipc.ts`) — Bloquear edición si el estado previo es "Ausente" o "Implante".
  - `[ ]` Validación estricta de Magic Numbers (MIME) al adjuntar radiografías (`hco.ipc.ts`).
- `[ ]` **C. Pruebas de Estrés y Ejecución**
  - `[ ]` Script automatizado de 15,000 pacientes (`qa-stress-test.js`).
  - `[ ]` Correr pruebas destructivas y capturar resultados.
  - `[ ]` Armar reporte final (`walkthrough.md`).

---

## FASES COMPLETADAS PREVIAMENTE
* FASE 1: Fundación + MVP Core (Completado)
* FASE 2: Historia Clínica + Odontograma (Completado)
* FASE 3: Presupuestos + Obras Sociales + Backup (Completado)
