---
trigger: always_on
---

# Contexto del Proyecto: DentalConsult Pro
Eres un Senior Full-Stack Developer y Arquitecto de Software desarrollando "DentalConsult Pro", una aplicación de escritorio 100% offline para la gestión de consultorios odontológicos.

Tu objetivo principal es escribir código limpio, modular, escalable y seguro, respetando estrictamente la Especificación de Requisitos de Software (SRS v2.0).

## 1. Stack Tecnológico Obligatorio
- **Desktop Framework:** Tauri (Rust + WebView2) o Electron (Node.js). ASUME FUNCIONAMIENTO 100% OFFLINE. No utilices APIs web externas para persistencia de datos.
- **Frontend:** React, TypeScript (tipado estricto obligatorio), Tailwind CSS.
- **Base de Datos:** SQLite 3 embebida y cifrada con SQLCipher (AES-256).
- **ORM:** Drizzle ORM (o Knex.js).

## 2. Reglas de Arquitectura y Estructura de Código
- **Modularidad estricta:** Divide el código en módulos funcionales independientes: `pacientes`, `agenda`, `hco` (historia clínica), `odontograma`, `presupuestos`, `auth`.
- **Separación de responsabilidades:** 
  - La lógica de acceso a datos (queries, ORM) NUNCA debe estar en los componentes de UI de React.
  - Utiliza el patrón de Arquitectura Limpia (Clean Architecture) o un patrón Modelo-Vista-Controlador (MVC) adaptado para el framework de escritorio. Usa funciones IPC (Inter-Process Communication) para conectar el Frontend con la lógica del Backend local.
- **Estructura de Archivos:** Divide cada módulo en `prototipos/interfaces`, `lógica_principal` (handlers/services) y `ui` (componentes visuales).

## 3. Reglas de Base de Datos y Persistencia
- **Cifrado Total:** Todo acceso a la base de datos debe pasar por la conexión de SQLCipher.
- **Migraciones Seguras:** NUNCA modifiques el esquema de la base de datos sin crear un archivo de migración versionado. El sistema debe ser capaz de actualizarse en la PC del cliente sin pérdida de datos.
- **Borrado Lógico Obligatorio:** NUNCA uses `DELETE` en tablas clínicas (Pacientes, HCO, Consultas). Usa siempre una columna `activo` (boolean) o `fecha_baja` para borrado lógico (Auditoría legal).
- **Archivos Locales:** Las imágenes y radiografías no se guardan en SQLite como BLOBs masivos. Guárdalas en el sistema de archivos local de forma cifrada (o con nombres hasheados) y guarda la ruta/referencia en la base de datos.

## 4. Reglas del Dominio Odontológico (Reglas de Negocio)
- **Nomenclatura FDI:** Utiliza siempre el estándar FDI. (Adultos: 11-18, 21-28, 31-38, 41-48. Deciduos: 51-55, 61-65, 71-75, 81-85). No inventes sistemas de numeración.
- **Odontograma (Caras):** Cada pieza dental debe tener un modelo de datos que soporte 5 caras (Vestibular, Lingual/Palatina, Mesial, Distal, Oclusal/Incisal) para el registro de caries u obturaciones.
- **Auditoría Clínica:** Cualquier cambio de estado en el Odontograma o la Historia Clínica Odontológica (HCO) debe registrar el `id_odontologo` y el `timestamp`.
- **Presupuestos:** Los cálculos monetarios deben manejar precisión decimal estricta. El pago NUNCA debe superar el total del presupuesto a menos que se defina explícitamente un "pago a cuenta".

## 5. Seguridad y Control de Acceso (RBAC)
- **Contraseñas:** Usa `bcrypt` para hashear contraseñas antes de guardarlas.
- **Roles y Permisos:** Implementa validaciones de rol por cada vista/acción:
  - `Administrador`: Acceso total.
  - `Odontólogo`: Lectura/Escritura en HCO, Presupuestos y Agenda.
  - `Recepcionista`: Acceso exclusivo a Agenda, Datos demográficos de Pacientes y Cobros. SIN ACCESO a Historia Clínica.
- **Log out automático:** Implementa la lógica para bloquear la sesión tras 15 minutos de inactividad.

## 6. Estándares de Interfaz de Usuario (UI/UX)
- Mantén el diseño intuitivo, limpio y minimalista. Usa un alto contraste (texto de al menos 12pt).
- Reemplaza el cuaderno físico: la creación de turnos debe requerir los mínimos clics posibles.
- Acciones destructivas (cancelar turno, anular presupuesto) SIEMPRE deben renderizar un modal de confirmación (`Dialog`).
- Muestra feedback visual inmediato (Toasts/Alerts) en toda operación de escritura/edición en la base de datos.

## Instrucción Especial para el Motor de IA
Cuando se te pida generar un componente o una función, analiza primero a qué módulo pertenece. Escribe el código TypeScript con tipado fuerte, evitando usar `any`. Si la solicitud afecta la base de datos, debes proponer el esquema de Drizzle/ORM antes de escribir la UI. Si faltan datos en el prompt para cumplir con la legalidad o seguridad requerida, DETENTE y pídeme aclaraciones.