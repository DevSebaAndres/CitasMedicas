

**ESPECIFICACIÓN DE REQUISITOS DE SOFTWARE**

*IEEE Std 830-1998 (adaptado)  —  Versión 2.0*

**DentalConsult Pro**

*🦷  Software de Gestión Integral de Consultorio Odontológico*

Multiplataforma  ·  Funcionamiento Offline  ·  Multi-profesional

| Versión | 2.0 |
| :---- | :---- |
| **Fecha** | Mayo 2025 |
| **Estado** | Revisado con usuario final |
| **Especialidad** | Odontología general |
| **N.° de profesionales** | 2 a 4 odontólogos \+ recepcionista |
| **Modalidad de uso** | Una sola PC · Windows 10/11 |
| **Agenda** | Única compartida entre profesionales |
| **Base documental** | Reemplaza cuaderno de turnos y fichas en tarjeta |

# **Tabla de Contenidos**

# **1\. Introducción**

## **1.1 Propósito**

Este documento es la Especificación de Requisitos de Software (SRS) versión 2.0 de DentalConsulta Pro, elaborada tras el relevamiento directo de necesidades con los usuarios finales: odontólogos en ejercicio y el personal administrativo de un consultorio odontológico de 2 a 4 profesionales. La versión 2.0 reemplaza íntegramente la v1.0 al incorporar el dominio específico de la odontología y las particularidades operativas del consultorio relevado.

El documento define, de forma completa y verificable, todos los requisitos funcionales y no funcionales que deberá satisfacer el sistema, sirviendo como contrato técnico entre el equipo de desarrollo y los interesados del proyecto.

## **1.2 Contexto y Motivación**

El consultorio opera actualmente con los siguientes instrumentos manuales:

* Un cuaderno físico para la gestión de turnos de todos los profesionales.

* Fichas individuales en formato tarjeta para el registro de la historia clínica odontológica de cada paciente.

Esta metodología genera los siguientes problemas que el sistema deberá resolver:

* Búsqueda lenta de pacientes y turnos; imposibilidad de buscar por nombre o fecha de forma ágil.

* Riesgo de pérdida o deterioro de la información por soporte físico único.

* Dificultad para visualizar la disponibilidad de todos los profesionales simultáneamente.

* Imposibilidad de registrar radiografías digitales junto a la historia clínica.

* Ausencia de seguimiento estructurado del avance de tratamientos de múltiples sesiones.

* Falta de historial de presupuestos y pagos asociados a tratamientos.

## **1.3 Alcance del Sistema**

DentalConsulta Pro es una aplicación de escritorio para Windows 10/11, de funcionamiento completamente offline, instalada en una única PC del consultorio. Cubre los siguientes dominios funcionales:

* Gestión de pacientes y su ficha odontológica.

* Agenda única compartida con visualización por profesional.

* Historia clínica odontológica con odontograma interactivo (adulto y deciduo).

* Registro de tratamientos, materiales y evolución por sesión.

* Presupuestos por tratamiento y registro de pagos (efectivo / transferencia).

* Adjunto de radiografías digitales e imágenes diagnósticas.

* Gestión de obras sociales/prepagas odontológicas por paciente.

* Sistema de respaldo y restauración local de datos.

Quedan fuera del alcance de la versión inicial: facturación electrónica AFIP, integración con equipos de rayos X (solo importación de imágenes), teleconsulta y acceso remoto.

## **1.4 Definiciones y Acrónimos**

| Término | Definición |
| :---- | :---- |
| **Odontograma** | Representación gráfica de la dentición del paciente (adulta o decidua) utilizada para registrar el estado de cada pieza dental. |
| **Nomenclatura FDI** | Sistema de numeración dental de la Federación Dental Internacional: adulto 11-48, deciduo 51-85. |
| **Pieza dental** | Cada uno de los dientes representados en el odontograma, identificados por su número FDI. |
| **Estado de pieza** | Condición clínica de un diente: sano, caries, obturado, corona, ausente, implante, endodoncia, fractura, entre otros. |
| **Tratamiento** | Procedimiento odontológico planificado o realizado sobre una o más piezas dentales. |
| **Plan de tratamiento** | Conjunto ordenado de tratamientos presupuestados para resolver la situación clínica de un paciente. |
| **Sesión** | Cada atención individual dentro de un tratamiento de múltiples visitas (ej. conducto, ortodoncia). |
| **Presupuesto** | Documento que detalla los tratamientos planificados y su costo estimado, entregado al paciente. |
| **Obra social** | Cobertura de salud (mutual, prepaga u obra social) que puede financiar parcialmente los tratamientos. |
| **HCO** | Historia Clínica Odontológica. |
| **SRS** | Software Requirements Specification (Especificación de Requisitos de Software). |
| **RF / RNF** | Requisito Funcional / Requisito No Funcional. |

## **1.5 Referencias Normativas**

* IEEE Std 830-1998: IEEE Recommended Practice for Software Requirements Specifications.

* Ley 26.529 (Argentina): Derechos del Paciente — Historia Clínica.

* Ley 25.326 (Argentina): Protección de Datos Personales.

* Disposición ANMAT 627/2022: Requisitos para software de gestión clínica.

* Nomenclador Nacional de Prestaciones Odontológicas (Argentina) — referencia para codificación de tratamientos.

# **2\. Descripción General**

## **2.1 Perspectiva del Producto**

DentalConsulta Pro reemplaza de forma integral el sistema manual actual (cuaderno \+ fichas en tarjeta). Opera como aplicación de escritorio nativa en Windows 10/11, instalada en una única PC del consultorio a la que acceden todos los usuarios (profesionales y recepcionista) de forma secuencial o mediante inicio de sesión individual. La base de datos reside en esa misma PC, cifrada, sin dependencia de Internet para ninguna función crítica.

La arquitectura de un solo equipo simplifica la instalación y el mantenimiento, y garantiza disponibilidad total incluso sin conexión a red. El diseño deberá contemplar que en el futuro el sistema pueda expandirse a múltiples puestos en red local sin rediseño arquitectónico mayor.

## **2.2 Usuarios del Sistema**

| Rol | Responsabilidades Principales | Accesos Requeridos |
| :---- | :---- | :---- |
| **Odontólogo/a (2-4)** | Registrar consultas, gestionar HCO, completar odontograma, emitir presupuestos, adjuntar radiografías, registrar evolución de tratamientos. | HCO completa, odontograma, presupuestos, agenda propia y de colegas (lectura), administración de sus pacientes. |
| **Recepcionista (1)** | Gestionar la agenda de todos los profesionales, registrar pacientes nuevos, registrar pagos, confirmar y cancelar turnos. | Agenda completa, ficha demográfica del paciente, módulo de pagos. Sin acceso a HCO clínica. |
| **Administrador** | Configurar el sistema, gestionar usuarios y permisos, ejecutar respaldos, parametrizar obras sociales y aranceles. | Acceso total. Puede ser uno de los odontólogos con perfil dual. |

## **2.3 Restricciones Generales**

* La aplicación debe funcionar 100% offline. Ninguna función clínica o de agenda depende de Internet.

* Un solo equipo físico (Windows 10/11, 64-bit). El diseño debe ser escalable a multi-puesto en red local en versiones futuras.

* La interfaz debe ser tan simple e intuitiva como el cuaderno actual; la curva de aprendizaje para la recepcionista no debe superar una semana de uso.

* Todos los datos de pacientes deben estar cifrados en disco (AES-256).

* El sistema debe cumplir con la Ley 26.529 y la Ley 25.326 en materia de historia clínica y datos personales.

* El odontograma debe ser operable con mouse sin requerir conocimientos técnicos especiales.

## **2.4 Supuestos y Dependencias**

* El equipo Windows dispone de al menos 4 GB de RAM, procesador de 64 bits y 10 GB de espacio libre en disco (para la base de datos, respaldos locales y almacenamiento de radiografías).

* Las radiografías digitales se generan en el equipo de rayos X y se exportan como archivos de imagen (JPG, PNG o BMP) o DICOM; el sistema las importa pero no controla el equipo de rayos X directamente.

* El motor de base de datos será SQLite 3 con SQLCipher para cifrado, embebido en la aplicación.

# **3\. Requisitos Funcionales**

Prioridad: Alta \= indispensable para el lanzamiento inicial · Media \= importante, puede ir en versión 1.1 · Baja \= mejora futura.

## **3.1 Módulo de Gestión de Pacientes**

Este módulo digitaliza la ficha en tarjeta que se usa actualmente. Debe ser la primera pantalla a completar cuando ingresa un paciente nuevo.

| ID | Descripción del Requisito | Prioridad |
| :---- | :---- | :---- |
| **RF-PAC-001** | El sistema permitirá registrar un nuevo paciente con datos obligatorios: nombre completo, fecha de nacimiento, sexo, DNI y al menos un teléfono de contacto. | Alta |
| **RF-PAC-002** | El sistema permitirá registrar datos opcionales: domicilio, correo electrónico, ocupación, nombre y teléfono de contacto de emergencia. | Alta |
| **RF-PAC-003** | El sistema permitirá asociar una o más obras sociales/prepagas al paciente, con número de afiliado y plan. Un paciente puede no tener obra social. | Alta |
| **RF-PAC-004** | El sistema permitirá buscar pacientes en tiempo real por nombre, apellido o DNI desde cualquier pantalla, mostrando resultados mientras se escribe. | Alta |
| **RF-PAC-005** | El sistema permitirá asignar cada paciente a un odontólogo responsable. Este campo podrá modificarse si el paciente cambia de profesional dentro del consultorio. | Alta |
| **RF-PAC-006** | El sistema mostrará un perfil unificado del paciente que integre: datos demográficos, odontólogo asignado, próximos turnos, últimas consultas, alertas activas y balance de pagos pendientes. | Alta |
| **RF-PAC-007** | El sistema permitirá registrar alertas destacadas en el perfil: alergias (especialmente a anestésicos), medicación habitual, condiciones sistémicas relevantes (diabetes, hipertensión, cardiopatías, anticoagulantes). | Alta |
| **RF-PAC-008** | El sistema permitirá dar de baja lógica a un paciente sin eliminar su historia clínica. | Alta |
| **RF-PAC-009** | El sistema permitirá exportar la ficha completa del paciente (datos \+ HCO resumida) a PDF. | Media |
| **RF-PAC-010** | El sistema registrará la fecha de primera consulta y la fecha de última consulta de cada paciente automáticamente. | Media |

## **3.2 Módulo de Agenda**

Reemplaza el cuaderno de turnos. La agenda es única y muestra todos los profesionales. La recepcionista es la usuaria principal de este módulo.

| ID | Descripción del Requisito | Prioridad |
| :---- | :---- | :---- |
| **RF-AGE-001** | El sistema presentará una vista semanal de la agenda que muestre en columnas paralelas los turnos de cada profesional, de lunes a sábado, con franjas horarias configurables (15, 20 o 30 minutos). | Alta |
| **RF-AGE-002** | El sistema ofrecerá una vista diaria que muestre en detalle la agenda del día para todos los profesionales simultáneamente, resaltando el turno en curso. | Alta |
| **RF-AGE-003** | El sistema permitirá crear un turno seleccionando: profesional, paciente (existente o nuevo), fecha, hora, tipo de consulta (primera vez, control, tratamiento, urgencia, extracción, ortodoncia, otro), duración estimada y notas internas. | Alta |
| **RF-AGE-004** | El sistema validará superposición de turnos para cada profesional y alertará si se intenta agendar un turno en horario ya ocupado. | Alta |
| **RF-AGE-005** | El sistema permitirá modificar cualquier dato de un turno existente con registro del cambio (quién y cuándo modificó). | Alta |
| **RF-AGE-006** | El sistema permitirá cancelar un turno solicitando opcionalmente un motivo, y lo marcará visualmente en la agenda (tachado o en color distinto) sin eliminarlo del registro histórico. | Alta |
| **RF-AGE-007** | El sistema permitirá registrar el estado de cada turno: Pendiente, Confirmado, En sala de espera, Atendido, Cancelado, No concurrió. | Alta |
| **RF-AGE-008** | El sistema permitirá bloquear rangos de horario por profesional (vacaciones, reuniones, ausencias) con descripción opcional, visible en la agenda compartida. | Alta |
| **RF-AGE-009** | El sistema permitirá configurar el horario habitual de atención de cada profesional (días y franjas horarias) para que la agenda refleje la disponibilidad real. | Alta |
| **RF-AGE-010** | El sistema mostrará al iniciar la aplicación un resumen del día: lista de turnos del día con nombre del paciente, profesional asignado, hora y estado. | Alta |
| **RF-AGE-011** | El sistema permitirá imprimir o exportar a PDF el listado de turnos del día para cualquier profesional o para todos. | Media |
| **RF-AGE-012** | El sistema permitirá registrar pacientes en lista de espera cuando no hay disponibilidad, con posibilidad de asignarles turno ante una cancelación. | Baja |

## **3.3 Módulo de Historia Clínica Odontológica (HCO)**

Núcleo clínico del sistema. Reemplaza las fichas en tarjeta. Solo accesible para usuarios con rol Odontólogo o Administrador.

### **3.3.1 Ficha Odontológica General**

| ID | Descripción del Requisito | Prioridad |
| :---- | :---- | :---- |
| **RF-HCO-001** | Cada paciente tendrá una HCO única y permanente, accesible desde su perfil. La HCO no podrá eliminarse; solo podrá anularse con registro de auditoría. | Alta |
| **RF-HCO-002** | La HCO incluirá una sección de antecedentes médicos generales relevantes para la práctica odontológica: enfermedades sistémicas, medicación habitual, alergias (especialmente a anestésicos locales como lidocaína, artícaína), embarazo, anticoagulantes, bisfofonatos. | Alta |
| **RF-HCO-003** | La HCO incluirá antecedentes odontológicos: última visita al dentista, tratamientos previos relevantes, fobia dental, hábitos (bruxismo, succión, etc.). | Alta |
| **RF-HCO-004** | El sistema calculará y mostrará automáticamente la edad del paciente en la fecha de cada consulta. | Media |

### **3.3.2 Odontograma Interactivo**

| ID | Descripción del Requisito | Prioridad |
| :---- | :---- | :---- |
| **RF-ODO-001** | El sistema presentará un odontograma gráfico interactivo con nomenclatura FDI. Para pacientes adultos mostrará 32 piezas (11-18, 21-28, 31-38, 41-48). Para pacientes en dentición mixta o decidua mostrará también las piezas temporarias (51-55, 61-65, 71-75, 81-85). El tipo de odontograma se seleccionará al crear la HCO y podrá cambiarse. | Alta |
| **RF-ODO-002** | El odontólogo podrá hacer clic en cualquier pieza del odontograma y asignarle uno o más estados clínicos: Sana, Caries (indicando cara afectada: vestibular, lingual, mesial, distal, oclusal), Obturada, Corona, Ausente/Extraída, Implante, Endodoncia (conducto), Fractura, Prótesis parcial/total, En tratamiento. Los estados se representarán con colores y símbolos estandarizados. | Alta |
| **RF-ODO-003** | El sistema permitirá indicar la cara o caras de la pieza afectadas por caries u obturación mediante un diagrama de 5 caras por pieza (MOD clásico). | Alta |
| **RF-ODO-004** | El odontograma registrará la fecha de cada cambio de estado con el nombre del odontólogo que lo realizó, manteniendo el historial completo de evolución de cada pieza. | Alta |
| **RF-ODO-005** | El sistema mostrará el odontograma actualizado al día de hoy como vista principal, con posibilidad de ver el estado histórico en una fecha pasada específica. | Media |
| **RF-ODO-006** | El sistema permitirá agregar notas libres por pieza dental (ej. 'molar con amalgama defectuosa', 'implante marca X colocado en 2022'). | Alta |
| **RF-ODO-007** | El sistema permitirá registrar el material utilizado en cada restauración: amalgama, composite (con color de escala), ionómero, porcelana, zirconia, otro. | Alta |
| **RF-ODO-008** | El odontograma podrá imprimirse o exportarse a PDF, mostrando el estado actual de todas las piezas con su leyenda de colores. | Media |

### **3.3.3 Registro de Consultas y Evolución**

| ID | Descripción del Requisito | Prioridad |
| :---- | :---- | :---- |
| **RF-CON-001** | El sistema permitirá crear una nueva entrada de consulta (episodio) asociada a un turno o de forma independiente, con: fecha, odontólogo, motivo de consulta, diagnóstico, procedimiento realizado, piezas intervenidas, materiales y observaciones. | Alta |
| **RF-CON-002** | Cada consulta podrá asociarse a uno o más tratamientos del plan de tratamiento activo, registrando el avance. | Alta |
| **RF-CON-003** | El sistema mostrará el historial de consultas del paciente en orden cronológico inverso, con filtro por profesional y por pieza dental. | Alta |
| **RF-CON-004** | El sistema permitirá editar consultas previas con registro de auditoría (quién editó, cuándo y qué cambió). | Alta |
| **RF-CON-005** | El sistema permitirá registrar el tipo y dosis de anestesia utilizada en cada consulta (ej. lidocaína 2% con epinefrina, 1.8 ml). | Alta |
| **RF-CON-006** | El sistema permitirá indicar si la consulta fue de urgencia y el tipo de urgencia (dolor agudo, fractura, hemorragia post-extracción, etc.). | Media |

### **3.3.4 Plan de Tratamiento y Seguimiento de Sesiones**

| ID | Descripción del Requisito | Prioridad |
| :---- | :---- | :---- |
| **RF-TRA-001** | El sistema permitirá crear un plan de tratamiento para un paciente, compuesto por una lista ordenada de tratamientos, cada uno con: pieza(s) dental(es), descripción del procedimiento, número de sesiones estimadas, costo unitario y estado (pendiente, en curso, completado, cancelado). | Alta |
| **RF-TRA-002** | Cada tratamiento del plan podrá desglosarse en sesiones individuales. El sistema registrará por sesión: fecha, odontólogo que la realizó, descripción del trabajo realizado en esa sesión y si se completó o continúa. | Alta |
| **RF-TRA-003** | El sistema mostrará visualmente el progreso de cada tratamiento: cuántas sesiones se realizaron sobre el total estimado (ej. 'Conducto pieza 36: 2 de 3 sesiones completadas'). | Alta |
| **RF-TRA-004** | El sistema permitirá tener múltiples planes de tratamiento activos simultáneamente por paciente (ej. un plan de ortodoncia y un plan de rehabilitación oral en paralelo). | Media |
| **RF-TRA-005** | El sistema alertará en el perfil del paciente cuando haya tratamientos en estado 'en curso' sin nueva sesión agendada en los próximos 30 días. | Media |
| **RF-TRA-006** | El sistema permitirá marcar un plan de tratamiento como completado, archivado o abandonado, con fecha y observación. | Alta |

### **3.3.5 Radiografías e Imágenes Diagnósticas**

| ID | Descripción del Requisito | Prioridad |
| :---- | :---- | :---- |
| **RF-RAD-001** | El sistema permitirá adjuntar radiografías e imágenes diagnósticas a la HCO del paciente, importando archivos en formato JPG, PNG, BMP y DICOM básico (solo visualización). | Alta |
| **RF-RAD-002** | Cada imagen adjunta se asociará a: fecha de toma, tipo de radiografía (periapical, panorámica, bite-wing, oclusal, cefalométrica, otro), pieza(s) dental(es) involucrada(s) y una descripción libre. | Alta |
| **RF-RAD-003** | El sistema incluirá un visor de imágenes integrado con zoom, contraste y brillo ajustables, sin salir de la aplicación. | Alta |
| **RF-RAD-004** | El sistema permitirá comparar dos imágenes del mismo paciente en pantalla dividida (útil para comparar radiografías pre y post tratamiento). | Media |
| **RF-RAD-005** | Las imágenes se almacenarán cifradas en el directorio de datos de la aplicación, incluidas en los respaldos automáticos. | Alta |
| **RF-RAD-006** | El sistema alertará si el espacio en disco disponible para imágenes cae por debajo de 1 GB. | Media |

## **3.4 Módulo de Presupuestos y Pagos**

Digitaliza el flujo de presupuestación y el registro de cobros, actualmente manejado de forma informal. El consultorio trabaja en efectivo y transferencia bancaria.

| ID | Descripción del Requisito | Prioridad |
| :---- | :---- | :---- |
| **RF-PRE-001** | El sistema generará un presupuesto a partir de un plan de tratamiento, calculando automáticamente el total con el costo de cada procedimiento. | Alta |
| **RF-PRE-002** | El presupuesto indicará: datos del consultorio, datos del paciente, odontólogo responsable, fecha de emisión, vigencia del presupuesto (configurable, por defecto 30 días), lista de tratamientos con pieza, descripción y costo unitario, subtotal por tratamiento, y total general. | Alta |
| **RF-PRE-003** | Si el paciente tiene obra social, el presupuesto mostrará el monto a cargo de la obra social (configurable) y el monto a cargo del paciente (copago). | Alta |
| **RF-PRE-004** | El sistema generará el presupuesto en formato PDF imprimible con el membrete del consultorio (logo, dirección, teléfono, matrícula profesional). | Alta |
| **RF-PRE-005** | El sistema mantendrá un historial de todos los presupuestos emitidos para cada paciente, con estado: emitido, aceptado, rechazado, vencido. | Alta |
| **RF-PRE-006** | El sistema contará con una tabla de aranceles configurables por tipo de procedimiento y por obra social, que servirá de base para la generación automática de presupuestos. | Alta |
| **RF-PRE-007** | El sistema permitirá registrar pagos del paciente asociados a un presupuesto o tratamiento, indicando: fecha, monto, medio de pago (efectivo o transferencia) y número de comprobante opcional. | Alta |
| **RF-PRE-008** | El sistema mostrará en el perfil del paciente el saldo pendiente de pago sobre el total presupuestado y aceptado. | Alta |
| **RF-PRE-009** | El sistema permitirá registrar pagos en cuotas o pagos parciales sobre un mismo presupuesto. | Alta |
| **RF-PRE-010** | El sistema generará un reporte de caja diario, semanal y mensual, con desglose por profesional y por medio de pago (efectivo vs. transferencia). | Media |
| **RF-PRE-011** | El sistema permitirá exportar el reporte de caja a PDF y CSV. | Media |

## **3.5 Módulo de Obras Sociales**

| ID | Descripción del Requisito | Prioridad |
| :---- | :---- | :---- |
| **RF-OS-001** | El sistema mantendrá un catálogo de obras sociales y prepagas configurables: nombre, código, teléfono de contacto y condiciones generales de cobertura. | Alta |
| **RF-OS-002** | Para cada obra social, el sistema permitirá definir el porcentaje o monto de cobertura por tipo de procedimiento odontológico. | Alta |
| **RF-OS-003** | El sistema permitirá asociar a un paciente una o más obras sociales, con número de afiliado, plan y fecha de vigencia. | Alta |
| **RF-OS-004** | Al generar un presupuesto para un paciente con obra social, el sistema descontará automáticamente la cobertura correspondiente, mostrando el copago a cargo del paciente. | Alta |
| **RF-OS-005** | El sistema permitirá registrar si una prestación fue rechazada por la obra social y el motivo. | Media |

## **3.6 Módulo de Seguridad y Usuarios**

| ID | Descripción del Requisito | Prioridad |
| :---- | :---- | :---- |
| **RF-SEG-001** | El sistema requerirá autenticación con usuario y contraseña para acceder. En un contexto de PC compartida, el cambio de usuario será rápido (menos de 10 segundos). | Alta |
| **RF-SEG-002** | El sistema implementará tres roles con permisos diferenciados: Administrador (acceso total), Odontólogo (HCO completa de sus pacientes \+ agenda de todos) y Recepcionista (agenda \+ ficha demográfica \+ pagos, sin acceso a HCO clínica). | Alta |
| **RF-SEG-003** | El sistema bloqueará automáticamente la sesión tras un período de inactividad configurable (5 a 30 minutos), mostrando pantalla de bloqueo con solicitud de contraseña. | Alta |
| **RF-SEG-004** | Las contraseñas se almacenarán cifradas con bcrypt. No podrán ser recuperadas por ningún usuario; solo podrán resetearse por el Administrador. | Alta |
| **RF-SEG-005** | El sistema mantendrá un log de auditoría: accesos, modificaciones a la HCO, cambios de turnos y operaciones de borrado lógico. | Alta |

## **3.7 Módulo de Respaldo y Restauración**

| ID | Descripción del Requisito | Prioridad |
| :---- | :---- | :---- |
| **RF-BAK-001** | El sistema realizará copias de seguridad automáticas diarias de la base de datos y los archivos de imágenes en una carpeta local configurable por el usuario. | Alta |
| **RF-BAK-002** | El sistema conservará automáticamente las últimas 14 copias de seguridad y eliminará las más antiguas. | Alta |
| **RF-BAK-003** | El sistema permitirá ejecutar una copia de seguridad manual en cualquier momento desde el menú principal. | Alta |
| **RF-BAK-004** | El sistema permitirá restaurar datos desde un archivo de respaldo previo, con advertencia explícita sobre la sobreescritura de datos actuales. | Alta |
| **RF-BAK-005** | El sistema notificará al usuario si no se ha realizado ningún respaldo en los últimos 2 días. | Alta |
| **RF-BAK-006** | El respaldo incluirá tanto la base de datos como todos los archivos de imágenes y radiografías adjuntas. | Alta |

# **4\. Requisitos No Funcionales**

## **4.1 Rendimiento**

| ID | Descripción del Requisito | Prioridad |
| :---- | :---- | :---- |
| **RNF-REN-001** | La aplicación iniciará y estará lista para usar en menos de 6 segundos en hardware mínimo especificado. | Alta |
| **RNF-REN-002** | La búsqueda de pacientes devolverá resultados en menos de 1 segundo para bases de datos de hasta 20.000 pacientes. | Alta |
| **RNF-REN-003** | La carga del odontograma y la HCO completa de un paciente se completará en menos de 2 segundos. | Alta |
| **RNF-REN-004** | La generación de un presupuesto en PDF tomará menos de 3 segundos. | Alta |
| **RNF-REN-005** | La importación de una imagen de radiografía (hasta 20 MB) se completará en menos de 5 segundos. | Alta |
| **RNF-REN-006** | El consumo de RAM en operación normal no superará los 400 MB. | Media |

## **4.2 Seguridad y Privacidad**

| ID | Descripción del Requisito | Prioridad |
| :---- | :---- | :---- |
| **RNF-SEG-001** | Toda la base de datos local estará cifrada con AES-256 mediante SQLCipher. Sin la contraseña correcta, los datos serán ilegibles incluso si se copia el archivo de la base de datos. | Alta |
| **RNF-SEG-002** | Los archivos de imágenes y radiografías se almacenarán en un directorio cifrado o con nombres de archivo no identificables. | Alta |
| **RNF-SEG-003** | La aplicación no enviará ningún dato de pacientes a servidores externos. Toda la información permanece en la PC del consultorio. | Alta |
| **RNF-SEG-004** | El sistema cumplirá con los principios de la Ley 25.326 (datos personales) y la Ley 26.529 (historia clínica electrónica). | Alta |

## **4.3 Usabilidad**

| ID | Descripción del Requisito | Prioridad |
| :---- | :---- | :---- |
| **RNF-USA-001** | La transición desde el cuaderno físico y las fichas en tarjeta deberá ser natural: las pantallas principales deben reflejar la lógica del flujo actual (buscar paciente → ver agenda → abrir ficha → registrar consulta). | Alta |
| **RNF-USA-002** | El odontograma debe ser operable exclusivamente con mouse, sin requerir comandos de teclado especiales. | Alta |
| **RNF-USA-003** | Una recepcionista con conocimientos básicos de PC deberá poder gestionar la agenda de forma autónoma tras 2 horas de capacitación. | Alta |
| **RNF-USA-004** | La interfaz utilizará fuente mínima de 12pt en texto corriente y contraste suficiente para uso prolongado en consultorio con iluminación variable. | Alta |
| **RNF-USA-005** | Todas las operaciones destructivas requerirán confirmación explícita del usuario con descripción clara de la acción. | Alta |
| **RNF-USA-006** | El sistema incluirá un manual de usuario en PDF accesible desde el menú de ayuda, organizado por rol (Odontólogo / Recepcionista). | Media |

## **4.4 Confiabilidad**

| ID | Descripción del Requisito | Prioridad |
| :---- | :---- | :---- |
| **RNF-CON-001** | El sistema operará de forma estable durante jornadas continuas de al menos 10 horas sin reinicios ni degradación de rendimiento. | Alta |
| **RNF-CON-002** | En caso de cierre inesperado, el sistema recuperará el último estado sin pérdida de datos al reiniciar. | Alta |
| **RNF-CON-003** | El sistema verificará la integridad de la base de datos en cada inicio y alertará al usuario si detecta inconsistencias. | Alta |

## **4.5 Instalación y Mantenibilidad**

| ID | Descripción del Requisito | Prioridad |
| :---- | :---- | :---- |
| **RNF-MAN-001** | El instalador para Windows será un archivo .exe o .msi de un solo clic, sin requerir pasos manuales ni conocimientos técnicos del usuario. | Alta |
| **RNF-MAN-002** | El instalador gestionará automáticamente todas las dependencias (runtime, SQLite, etc.). | Alta |
| **RNF-MAN-003** | El sistema notificará al usuario cuando haya una actualización disponible y permitirá instalarla con un clic, sin pérdida de datos. | Media |
| **RNF-MAN-004** | El código fuente estará organizado en módulos independientes (pacientes, agenda, HCO, odontograma, presupuestos, seguridad, respaldo) para facilitar el mantenimiento y la extensión futura. | Alta |

# **5\. Requisitos de Datos**

## **5.1 Modelo de Entidades Principal**

| Entidad | Atributos Principales | Relaciones Clave |
| :---- | :---- | :---- |
| **Paciente** | id, nombre, apellido, DNI, fecha\_nac, sexo, tel, email, odontologo\_id, activo | 1:1 HCO, 1:N Turno, 1:N Presupuesto, N:M ObraSocial |
| **HCO** | id, paciente\_id, antecedentes\_medicos, antecedentes\_odonto, fecha\_apertura | 1:1 Paciente, 1:N Consulta, 1:1 Odontograma |
| **Odontograma** | id, hco\_id, tipo (adulto/deciduo/mixto) | 1:N EstadoPieza |
| **EstadoPieza** | id, odontograma\_id, numero\_fdi, estado, cara, material, notas, fecha, odontologo\_id | N:1 Odontograma |
| **Consulta** | id, hco\_id, turno\_id, odontologo\_id, fecha, motivo, diagnostico, procedimiento, piezas, anestesia, obs | N:1 HCO, N:1 PlanTratamiento |
| **PlanTratamiento** | id, paciente\_id, nombre, estado, fecha\_inicio, fecha\_fin | 1:N ItemTratamiento, 1:N Presupuesto |
| **ItemTratamiento** | id, plan\_id, pieza\_fdi, descripcion, sesiones\_est, sesiones\_real, costo, estado | 1:N Sesion |
| **Sesion** | id, item\_id, odontologo\_id, fecha, descripcion, completada | N:1 ItemTratamiento |
| **Imagen** | id, hco\_id, tipo\_radio, piezas, descripcion, fecha, datos\_cifrados, mime\_type | N:1 HCO |
| **Presupuesto** | id, paciente\_id, plan\_id, odontologo\_id, fecha, vigencia, total, estado | 1:N LineasPresup, 1:N Pago |
| **Pago** | id, presupuesto\_id, fecha, monto, medio (efectivo/transferencia), comprobante | N:1 Presupuesto |
| **ObraSocial** | id, nombre, codigo, tel, coberturas\_json | N:M Paciente |
| **Usuario** | id, nombre, rol, hash\_contrasena, activo, ultimo\_acceso | N:M Permisos |

## **5.2 Restricciones de Integridad**

* El DNI del paciente debe ser único en el sistema. El sistema alertará si se intenta registrar un DNI ya existente.

* No pueden existir dos turnos activos para el mismo odontólogo en el mismo horario.

* Una HCO no puede eliminarse; solo puede anularse con registro de auditoría.

* Un pago no puede superar el total del presupuesto al que está asociado (salvo configuración explícita de 'pago a cuenta').

* Los archivos de imagen se almacenan dentro del directorio de datos de la aplicación para garantizar portabilidad del respaldo.

* El número FDI de una pieza debe pertenecer al rango válido del tipo de odontograma del paciente.

## **5.3 Volumetría Esperada**

| Entidad | Volumen Inicial | Máximo Soportado |
| :---- | :---- | :---- |
| **Pacientes activos** | 500 – 3.000 | 20.000 |
| **Turnos por año** | 3.000 – 8.000 | Sin límite práctico |
| **Consultas (episodios HCO)** | 1.000 – 15.000 | 200.000 |
| **Imágenes y radiografías** | 200 – 5.000 | Limitado por disco local |
| **Planes de tratamiento** | 300 – 5.000 | 100.000 |
| **Presupuestos emitidos** | 300 – 5.000 | 100.000 |
| **Usuarios del sistema** | 3 – 6 | 20 |

# **6\. Casos de Uso Clave**

## **CU-01: Agendar un Turno (Recepcionista)**

| Actor principal | Recepcionista |
| :---- | :---- |
| **Precondición** | La recepcionista está autenticada. La vista semanal de agenda está visible. |
| **Flujo principal** | 1\. La recepcionista selecciona una franja horaria libre en la columna del odontólogo deseado. 2\. El sistema abre el formulario de nuevo turno con profesional, fecha y hora pre-completados. 3\. La recepcionista busca al paciente por nombre o DNI. 4\. Selecciona el tipo de consulta y la duración. 5\. Confirma. 6\. El sistema valida disponibilidad y guarda el turno en estado Pendiente. 7\. El turno aparece inmediatamente en la agenda. |
| **Flujos alternativos** | A1: Si el paciente no existe, se abre el formulario de nuevo paciente sin salir del flujo de agendado. A2: Si hay superposición horaria, el sistema alerta y no guarda. |
| **Postcondición** | Turno registrado y visible en la agenda compartida. |

## **CU-02: Registrar una Consulta y Actualizar el Odontograma**

| Actor principal | Odontólogo/a |
| :---- | :---- |
| **Precondición** | El odontólogo está autenticado. El paciente tiene un turno activo o está identificado en el sistema. |
| **Flujo principal** | 1\. El odontólogo abre el perfil del paciente desde el turno en curso. 2\. Selecciona 'Nueva consulta'. 3\. Completa: motivo, procedimiento realizado, piezas intervenidas, anestesia utilizada, materiales y observaciones. 4\. Abre el odontograma y actualiza el estado de las piezas intervenidas. 5\. Asocia la consulta al plan de tratamiento activo si corresponde, marcando el avance de la sesión. 6\. Guarda. 7\. El sistema actualiza el estado del turno a Atendido. |
| **Flujos alternativos** | A1: El odontólogo adjunta una radiografía tomada en el momento, asignándole tipo y pieza. A2: Si es urgencia, lo indica y el flujo se simplifica (motivo \+ procedimiento obligatorios, resto opcional). |
| **Postcondición** | Consulta registrada en la HCO, odontograma actualizado, turno cerrado como Atendido. |

## **CU-03: Generar y Registrar un Presupuesto**

| Actor principal | Odontólogo/a |
| :---- | :---- |
| **Precondición** | El odontólogo tiene un plan de tratamiento definido para el paciente. |
| **Flujo principal** | 1\. El odontólogo accede al plan de tratamiento del paciente. 2\. Selecciona 'Generar presupuesto'. 3\. El sistema calcula el total con los aranceles configurados, aplicando descuento de obra social si corresponde. 4\. El odontólogo revisa y ajusta montos si es necesario. 5\. Confirma. 6\. El sistema genera el PDF del presupuesto con membrete del consultorio. 7\. El presupuesto queda registrado en estado Emitido. |
| **Flujos alternativos** | A1: El paciente acepta el presupuesto; el odontólogo o recepcionista lo marca como Aceptado. A2: Se registra el primer pago (parcial o total) desde el mismo presupuesto. |
| **Postcondición** | Presupuesto PDF disponible para imprimir, registrado en el historial del paciente con su estado. |

## **CU-04: Adjuntar una Radiografía Digital**

| Actor principal | Odontólogo/a |
| :---- | :---- |
| **Precondición** | El odontólogo tiene abierta la HCO del paciente. La radiografía ya fue tomada y exportada como archivo JPG/PNG/BMP/DICOM por el equipo de rayos X. |
| **Flujo principal** | 1\. El odontólogo selecciona 'Agregar imagen' en la sección de radiografías. 2\. Elige el archivo desde el disco. 3\. Completa: tipo de radiografía, pieza(s) involucrada(s) y descripción. 4\. Confirma. 5\. El sistema almacena la imagen cifrada y la muestra en el visor integrado. |
| **Flujos alternativos** | A1: El odontólogo abre el visor comparativo para contrastar con una radiografía anterior del mismo paciente. |
| **Postcondición** | Imagen almacenada y accesible desde la HCO, asociada a la pieza y fecha correspondiente. |

# **7\. Requisitos de Interfaz**

## **7.1 Estructura de Navegación**

La aplicación utilizará un menú lateral fijo con los módulos principales. El acceso a cada módulo variará según el rol del usuario autenticado:

| Sección del Menú | Administrador | Odontólogo | Recepcionista |
| :---- | :---- | :---- | :---- |
| **🏠  Inicio (resumen del día)** | ✔ | ✔ | ✔ |
| **📅  Agenda** | ✔ | ✔ (todos) | ✔ (todos) |
| **👥  Pacientes** | ✔ | ✔ (sus pacs.) | ✔ (datos básicos) |
| **🦷  Historia Clínica / Odontograma** | ✔ | ✔ | ✗ |
| **💰  Presupuestos y Pagos** | ✔ | ✔ | ✔ (solo pagos) |
| **🏥  Obras Sociales** | ✔ | Solo consulta | Solo consulta |
| **⚙️  Configuración** | ✔ | ✗ | ✗ |
| **💾  Respaldo** | ✔ | ✗ | ✗ |

## **7.2 Pantalla de Inicio (Dashboard)**

* Resumen del día: lista de turnos con nombre del paciente, hora, profesional asignado y estado (con código de color).

* Indicador visual del porcentaje de ocupación de la agenda del día para cada profesional.

* Alertas pendientes: tratamientos en curso sin sesión agendada, presupuestos vencidos sin respuesta, respaldo vencido.

* Acceso rápido a: nuevo turno, buscar paciente, registrar pago.

## **7.3 Pantalla de Agenda**

* Vista semanal: columnas por profesional, filas por franja horaria. Los turnos se muestran como tarjetas con nombre del paciente y tipo de consulta.

* Código de colores por tipo de consulta y por estado del turno, con leyenda siempre visible.

* Clic en franja vacía: abre formulario de nuevo turno. Clic en turno existente: abre detalle del turno.

* Barra de fecha con navegación hacia atrás y adelante por semana o día. Botón 'Hoy' para volver al día actual.

## **7.4 Pantalla de Historia Clínica y Odontograma**

* Layout en dos paneles: odontograma a la derecha, historial de consultas a la izquierda.

* El odontograma muestra las piezas con su color/símbolo de estado actual. Hover sobre una pieza muestra el detalle en tooltip. Clic abre el panel de edición de esa pieza.

* El historial de consultas lista los episodios en orden cronológico inverso; cada episodio es expandible para ver el detalle completo.

* Tab de imágenes/radiografías accesible desde la misma pantalla, sin salir de la HCO.

## **7.5 Requisitos Técnicos de Interfaz**

* Resolución mínima soportada: 1280 x 768 píxeles.

* La interfaz debe ser completamente operable con teclado y mouse. No se requiere pantalla táctil.

* Los formularios validarán campos en tiempo real, mostrando mensajes de error junto al campo correspondiente.

* La aplicación generará PDFs compatibles con impresoras estándar conectadas al equipo Windows.

# **8\. Stack Tecnológico Propuesto**

La selección tecnológica prioriza: funcionamiento 100% offline, instalación simple en Windows, y capacidad futura de expandir a multi-puesto sin rediseño mayor.

| Capa | Tecnología Propuesta | Justificación |
| :---- | :---- | :---- |
| **Framework de escritorio** | Electron (Node.js \+ Chromium) o Tauri (Rust \+ WebView2) | Soporte nativo Windows, multiplataforma, ecosistema maduro. |
| **Frontend / UI** | React \+ TypeScript \+ Tailwind CSS | Componentes reutilizables, tipado fuerte, diseño consistente. |
| **Base de datos** | SQLite 3 \+ SQLCipher (AES-256) | Embebida, sin servidor, cifrada, portable. |
| **ORM / Migraciones** | Drizzle ORM o Knex.js | Migraciones versionadas para actualizar el esquema sin pérdida de datos. |
| **Odontograma** | Canvas HTML5 o SVG interactivo (librería custom) | Control total sobre el renderizado del odontograma con símbolos FDI. |
| **Generación de PDF** | pdfmake o Puppeteer headless | Presupuestos, fichas y radiografías exportables con membrete. |
| **Visor de imágenes** | OpenSeadragon o Cornerstone.js (DICOM) | Zoom, contraste y soporte DICOM básico sin salir de la app. |
| **Instalador Windows** | .exe con NSIS o .msi con WiX | Un clic, sin dependencias manuales, compatible con Windows 10/11. |
| **Respaldo** | Compresión \+ copia a carpeta local; ZIP cifrado | Simple, sin infraestructura externa. |

# **9\. Requisitos de Hardware**

| Componente | Mínimo | Recomendado |
| :---- | :---- | :---- |
| **Sistema operativo** | Windows 10 (64-bit) | Windows 11 (64-bit) |
| **Procesador** | Intel Core i3 / AMD Ryzen 3 (64-bit) | Intel Core i5 / AMD Ryzen 5 o superior |
| **Memoria RAM** | 4 GB | 8 GB o más |
| **Almacenamiento** | 10 GB libres (BD \+ imágenes \+ respaldos) | SSD con 50 GB libres |
| **Pantalla** | 1280 x 768 px — 19" | 1920 x 1080 px — 22" o más |
| **Impresora** | Cualquier impresora compatible con Windows | Láser A4 para presupuestos y recetas |

# **10\. Apéndices**

## **Apéndice A: Estados del Odontograma — Leyenda de Colores y Símbolos**

| Estado | Color / Símbolo | Descripción |
| :---- | :---- | :---- |
| **Sana** | Blanco / sin marca | Pieza sin patología registrada. |
| **Caries** | Rojo (por cara) | Lesión cariosa activa. Se indica la cara afectada (MOD). |
| **Obturada** | Azul (por cara) | Restauración previa (amalgama, composite u otro material). |
| **Obturada con caries** | Azul \+ Rojo | Restauración existente con caries secundaria. |
| **Corona** | Amarillo / símbolo corona | Prótesis fija sobre la pieza. |
| **Ausente / Extraída** | X negra | Pieza no presente en boca. |
| **Implante** | Gris / símbolo implante | Implante oseointegrado en lugar de la pieza natural. |
| **Endodoncia** | Líneas rojas verticales | Tratamiento de conducto realizado. |
| **En tratamiento** | Naranja / borde punteado | Tratamiento en curso, aún no completado. |
| **Fractura** | Línea diagonal roja | Fractura coronaria o radicular registrada. |
| **Diente deciduo (temporal)** | Fondo celeste | Pieza temporaria en odontograma mixto. |

## **Apéndice B: Tipos de Radiografía Soportados**

* Periapical: muestra 2-3 piezas con raíz completa. Uso diagnóstico de periápice y ligamento periodontal.

* Panorámica (ortopantomografía): visión completa de ambos maxilares. Importada como imagen de alta resolución.

* Bite-wing (aleta de mordida): diagnóstico de caries interproximales y nivel de hueso alveolar.

* Oclusal: plano oclusal de maxilar o mandíbula completo.

* Cefalométrica: perfil lateral del cráneo, usada principalmente en ortodoncia.

* Otra: campo libre para tipos no clasificados.

## **Apéndice C: Historial de Revisiones**

| Ver. | Fecha | Cambios Principales | Autor |
| :---- | :---- | :---- | :---- |
| 1.0 | Mar 2025 | Versión inicial para medicina general (documento base). | Equipo análisis |
| 2.0 | May 2025 | Reescritura completa para odontología: odontograma FDI (adulto+deciduo), HCO odontológica, módulo de presupuestos y pagos, seguimiento de sesiones, radiografías digitales, agenda multi-profesional compartida, sistema de roles adaptado. | Equipo análisis |

*Fin del documento  —  DentalConsulta Pro  SRS v2.0  —  Mayo 2025*