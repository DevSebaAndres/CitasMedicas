# Guía de Usuario — DentalConsult Pro

Bienvenido a la guía oficial de usuario de **DentalConsult Pro**. Este manual está diseñado para enseñar al personal administrativo y a los profesionales de la salud cómo utilizar el sistema de forma rápida y eficiente.

---

## 1. Acceso al Sistema (Login)

Al iniciar la aplicación, te encontrarás con la pantalla de acceso.
Para ingresar, debes escribir tu **Usuario** y **Contraseña**.

> [!NOTE]
> **Usuarios por defecto (Demo):**
> - **Administrador:** `admin` / Contraseña: `admin123`
> - **Odontólogo:** `dra.gonzalez` o `dr.rodriguez` / Contraseña: `dental123`
> - **Recepción:** `recepcion` / Contraseña: `recep123`

*Dependiendo de tu rol (Administrador, Odontólogo o Recepcionista) tendrás acceso a diferentes módulos. Por ejemplo, Recepción no puede ver ni alterar la historia clínica por motivos de confidencialidad y legales.*

---

## 2. Gestión de Pacientes

El menú **Pacientes** es el núcleo administrativo. Aquí puedes ver el listado, buscar, agregar nuevos pacientes y gestionar su información.

### Agregar un nuevo Paciente
1. Ve al menú **Pacientes** (ícono de grupo) en la barra lateral.
2. Haz clic en el botón azul **"+ Nuevo paciente"** arriba a la derecha.
3. Rellena los datos demográficos.
   - **Obligatorios:** Nombre, Apellido, DNI, Fecha de nacimiento, Sexo y Teléfono.
   - Es **muy importante** completar el apartado de **Condiciones Sistémicas / Alergias**, ya que esta alerta se mostrará en color rojo siempre que se abra la historia clínica del paciente.
4. Haz clic en **Guardar**.

### Dar de Baja a un Paciente
El sistema implementa un **"Borrado Lógico"** para cumplir con la legislación sanitaria (ningún paciente ni su historia clínica debe borrarse de la base de datos de manera definitiva).
1. Busca al paciente en la barra de búsqueda y entra a su perfil.
2. Haz clic en el botón **"Dar de baja"** o cambiar su estado a inactivo (dependiendo de la configuración). El paciente dejará de aparecer en las búsquedas cotidianas pero sus datos clínicos permanecerán auditables.

### Perfil del Paciente
Al hacer clic sobre un paciente en la lista, entrarás a su Perfil. Desde aquí puedes:
- Ver sus alertas médicas en rojo brillante.
- Ver su próximo turno asignado.
- Ver el saldo deudor pendiente de pagos.
- Navegar rápidamente a su **Historia Clínica** o a la pestaña de **Presupuestos**.

---

## 3. Agenda y Turnos

El diseño de la agenda permite gestionar múltiples profesionales a la vez y ver la disponibilidad del consultorio.

### Agendar un Turno
1. Ve al menú **Agenda** (ícono de calendario).
2. Haz clic en cualquier espacio en blanco en el calendario, o en el botón **"+ Nuevo turno"**.
3. Selecciona al **Odontólogo**.
4. Escribe el nombre del **Paciente** para buscarlo en la base de datos y seleccionarlo.
5. Define el horario de inicio y fin, así como el tipo de consulta (Control, Consulta, Tratamiento, Urgencia).
6. Haz clic en **Guardar turno**. 
*Nota: El sistema no te permitirá asignar dos turnos a la misma hora para el mismo doctor.*

### Bloquear Horarios (Reuniones / Ausencias)
Si un odontólogo no estará disponible, haz clic en **Bloquear horario**. Esto marcará la zona en gris e impedirá que recepción otorgue turnos en ese horario.

### Cambiar el estado del Turno (Flujo de la sala de espera)
Desde el Dashboard (Inicio) o la Agenda, puedes cambiar el estado de los turnos para reflejar el progreso en el consultorio:
- **Pendiente** (color gris)
- **Confirmado** (color azul)
- **En Sala de Espera** (color naranja - *El paciente llegó*)
- **Atendido** (color verde - *Finalizado*)
- **No concurrió / Cancelado** (color rojo)

---

## 4. Historia Clínica Odontológica (HCO)

*(Acceso exclusivo para Odontólogos y Administradores).* 
Para acceder, entra al Perfil del paciente y haz clic en la pestaña **Historia Clínica**.

### Odontograma Interactivo (Pestaña 1)
La herramienta principal del odontólogo. Te permite registrar el estado de cada pieza dental bajo la Nomenclatura FDI.
1. Haz clic sobre una pieza dental en el diagrama.
2. En el panel lateral derecho que se abre, selecciona el **Estado clínico** (Sana, Caries, Obturada, Ausente, Corona, Endodoncia, Fractura, Implante).
3. Si seleccionas Caries u Obturada, el sistema te pedirá marcar las **Caras afectadas** (Vestibular, Lingual, Mesial, Distal, Oclusal) marcando las casillas.
4. El odontograma se pintará automáticamente en colores y el registro auditable guardará qué médico hizo la anotación y a qué hora.

### Registro de Consultas (Pestaña 2)
Funciona como la clásica hoja de evolución del cuaderno de historia clínica.
1. Haz clic en **"+ Nueva consulta"**.
2. Rellena el **Motivo**, el diagnóstico y el procedimiento realizado.
3. Puedes indicar si fue urgencia y qué materiales o anestesia utilizaste.
4. Las consultas aparecerán ordenadas de forma cronológica descendente.

### Imágenes y Radiografías (Pestaña 3)
El sistema guarda las radiografías en tu disco local de manera segura.
1. Haz clic en **"+ Adjuntar imagen"**.
2. Selecciona la foto o radiografía digital desde tu computadora.
3. Asígnale un tipo (Periapical, Panorámica, etc.) y una breve descripción.

---

## 5. Presupuestos y Cobros

Gestiona el flujo monetario desde el menú **Presupuestos y Pagos** (ícono de billete).

### Generar un Presupuesto
1. Entra a Presupuestos, busca al paciente o ingresa desde su perfil.
2. Haz clic en crear nuevo presupuesto.
3. Se agregaran las lineas que se vayan a cobrar multiplicando la cantidad por el precio unitario estipulado en los aranceles.

### Registrar un Pago (Cobranza)
El sistema admite pagos parciales (pagos a cuenta).
1. En el listado de presupuestos del paciente, busca un presupuesto con estado "Emitido" o "Aceptado".
2. Haz clic en **"+ Registrar pago"**.
3. Ingresa el **Monto** que el paciente está abonando y si lo hace en Efectivo o Transferencia.
4. El sistema restará ese dinero del total y actualizará el **Saldo pendiente** en color rojo. Cuando se paga en su totalidad, se mostrará en verde.

### Reporte de Caja Diaria
Para saber cuánto dinero ingresó hoy o en el mes:
1. Dentro de Presupuestos, haz clic en **"📊 Reporte de caja"** en la esquina superior derecha.
2. Filtra por la fecha de "Desde" y "Hasta".
3. Verás un panel indicando cuánto ingresó en Efectivo y cuánto en Transferencias.

---

## 6. Configuración y Seguridad (Backup)

### Administrar Obras Sociales
Desde el panel **Obras Sociales**, puedes dar de alta nuevos prestadores, códigos y datos de contacto, para luego asociarlos a los pacientes.

### Creación de Usuarios y Permisos
Desde la sección **⚙️ Configuración**:
Solo el Administrador puede crear nuevos usuarios (Doctores o Recepcionistas) y asignarles sus roles, modificando nombres de usuario y matrículas médicas.

### Aranceles (Lista de precios)
Desde Configuración > Aranceles, puedes editar directamente haciendo clic sobre el número del Costo para actualizar todos los precios de los procedimientos odontológicos (Amalgamas, Consultas, Endodoncias, etc.).

### 💾 Backup y Respaldo de Seguridad
La base de datos es 100% offline. Tus datos son tuyos. Para evitar pérdidas por daños en la computadora:
1. Ve a **Respaldo** en el menú izquierdo.
2. Haz clic en **"Crear respaldo ahora"**.
3. El sistema te pedirá una carpeta donde guardar. Selecciona preferentemente un pendrive o una carpeta sincronizada con Google Drive / OneDrive.
4. Automáticamente se generará un archivo ZIP que incluye la base de datos y todas las radiografías de los pacientes. 
> [!WARNING]
> Hazlo de forma rutinaria al terminar el día o la semana. El sistema emitirá una alerta visual si detecta que llevas muchos días sin realizar una copia de seguridad.
