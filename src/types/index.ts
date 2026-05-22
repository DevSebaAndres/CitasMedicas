// =====================================================
// GLOBAL TYPES — DentalConsult Pro
// =====================================================

export type Rol = 'administrador' | 'odontologo' | 'recepcionista'

export interface Usuario {
  id: number
  nombre: string
  apellido: string
  username: string
  rol: Rol
  matricula?: string
  email?: string
  activo: number
  ultimo_acceso?: string
}

export interface Paciente {
  id: number
  nombre: string
  apellido: string
  dni: string
  fecha_nac: string
  sexo: 'M' | 'F' | 'X'
  telefono: string
  email?: string
  domicilio?: string
  ocupacion?: string
  contacto_emergencia_nombre?: string
  contacto_emergencia_tel?: string
  odontologo_id?: number
  odontologo_nombre?: string
  odontologo_apellido?: string
  alergias?: string
  medicacion?: string
  condiciones_sistemicas?: string
  notas_alerta?: string
  activo: number
  fecha_primera_consulta?: string
  fecha_ultima_consulta?: string
  obras_sociales?: PacienteObraSocial[]
  proximo_turno?: any
  saldo_pendiente?: number
}

export interface ObraSocial {
  id: number
  nombre: string
  codigo?: string
  telefono?: string
  condiciones?: string
  coberturas_json?: string
  activo: number
}

export interface PacienteObraSocial {
  id: number
  paciente_id: number
  obra_social_id: number
  os_nombre: string
  numero_afiliado?: string
  plan?: string
  fecha_vigencia?: string
}

export type TipoConsulta = 'primera_vez' | 'control' | 'tratamiento' | 'urgencia' | 'extraccion' | 'ortodoncia' | 'otro'
export type EstadoTurno = 'pendiente' | 'confirmado' | 'en_sala' | 'atendido' | 'cancelado' | 'no_concurrio'

export interface Turno {
  id: number
  paciente_id?: number
  odontologo_id: number
  fecha: string
  hora_inicio: string
  hora_fin: string
  tipo_consulta: TipoConsulta
  estado: EstadoTurno
  duracion_minutos: number
  notas?: string
  motivo_cancelacion?: string
  es_bloqueo: number
  descripcion_bloqueo?: string
  paciente_nombre?: string
  paciente_apellido?: string
  paciente_telefono?: string
  odontologo_nombre?: string
  odontologo_apellido?: string
}

export interface HCO {
  id: number
  paciente_id: number
  tipo_odontograma: 'adulto' | 'deciduo' | 'mixto'
  anteced_enfermedades?: string
  anteced_medicacion?: string
  anteced_alergias?: string
  anteced_embarazo?: number
  anteced_anticoagulantes?: number
  anteced_bifosfonatos?: number
  anteced_ultima_visita?: string
  anteced_tratam_previos?: string
  anteced_fobia?: number
  anteced_habitos?: string
  fecha_apertura: string
}

export type EstadoPieza =
  | 'sana'
  | 'caries'
  | 'obturada'
  | 'obturada_caries'
  | 'corona'
  | 'ausente'
  | 'implante'
  | 'endodoncia'
  | 'en_tratamiento'
  | 'fractura'

export type CaraPieza = 'vestibular' | 'lingual' | 'mesial' | 'distal' | 'oclusal'

export interface OdontogramaEstado {
  id: number
  hco_id: number
  numero_fdi: number
  estado: EstadoPieza
  caras_afectadas?: string // JSON array of CaraPieza
  material?: string
  notas?: string
  odontologo_id?: number
  odontologo_nombre?: string
  odontologo_apellido?: string
  fecha: string
  activo: number
}

export interface Consulta {
  id: number
  hco_id: number
  turno_id?: number
  odontologo_id: number
  odontologo_nombre?: string
  odontologo_apellido?: string
  fecha: string
  motivo: string
  diagnostico?: string
  procedimiento?: string
  piezas_intervenidas?: string
  anestesia_tipo?: string
  anestesia_dosis?: string
  materiales?: string
  observaciones?: string
  es_urgencia?: number
  tipo_urgencia?: string
}

export interface PlanTratamiento {
  id: number
  paciente_id: number
  nombre: string
  estado: 'activo' | 'completado' | 'archivado' | 'abandonado'
  fecha_inicio: string
  fecha_fin?: string
  observaciones?: string
  items: PlanItem[]
  total_items?: number
  items_completados?: number
}

export interface PlanItem {
  id: number
  plan_id: number
  pieza_fdi?: number
  descripcion: string
  sesiones_estimadas: number
  sesiones_realizadas: number
  costo: number
  estado: 'pendiente' | 'en_curso' | 'completado' | 'cancelado'
  orden: number
  sesiones_registradas?: number
}

export interface Presupuesto {
  id: number
  paciente_id: number
  plan_id?: number
  odontologo_id: number
  odontologo_nombre?: string
  odontologo_apellido?: string
  fecha: string
  vigencia_dias: number
  total: number
  estado: 'emitido' | 'aceptado' | 'rechazado' | 'vencido'
  obra_social_id?: number
  obra_social_nombre?: string
  monto_obra_social?: number
  observaciones?: string
  lineas: PresupuestoLinea[]
  total_pagado?: number
  saldo_pendiente?: number
}

export interface PresupuestoLinea {
  id: number
  presupuesto_id: number
  descripcion: string
  pieza_fdi?: number
  cantidad: number
  costo_unitario: number
  subtotal: number
}

export interface Pago {
  id: number
  presupuesto_id: number
  paciente_id: number
  fecha: string
  monto: number
  medio: 'efectivo' | 'transferencia' | 'otro'
  comprobante?: string
  notas?: string
  registrado_por?: number
  registrado_por_nombre?: string
}

export interface Imagen {
  id: number
  hco_id: number
  nombre_archivo: string
  ruta_relativa: string
  tipo_radio: string
  piezas_involucradas?: string
  descripcion?: string
  fecha: string
  mime_type?: string
  tamano_bytes?: number
  fullPath?: string
}

export interface Arancel {
  id: number
  codigo: string
  descripcion: string
  costo: number
  categoria: string
}

// FDI tooth number ranges
export const FDI_ADULTO = [
  // Upper right: 11-18
  11, 12, 13, 14, 15, 16, 17, 18,
  // Upper left: 21-28
  21, 22, 23, 24, 25, 26, 27, 28,
  // Lower left: 31-38
  31, 32, 33, 34, 35, 36, 37, 38,
  // Lower right: 41-48
  41, 42, 43, 44, 45, 46, 47, 48,
]

export const FDI_DECIDUO = [
  51, 52, 53, 54, 55,
  61, 62, 63, 64, 65,
  71, 72, 73, 74, 75,
  81, 82, 83, 84, 85,
]

export const TIPO_CONSULTA_LABELS: Record<TipoConsulta, string> = {
  primera_vez: 'Primera vez',
  control: 'Control',
  tratamiento: 'Tratamiento',
  urgencia: 'Urgencia',
  extraccion: 'Extracción',
  ortodoncia: 'Ortodoncia',
  otro: 'Otro',
}

export const ESTADO_TURNO_LABELS: Record<EstadoTurno, string> = {
  pendiente: 'Pendiente',
  confirmado: 'Confirmado',
  en_sala: 'En sala de espera',
  atendido: 'Atendido',
  cancelado: 'Cancelado',
  no_concurrio: 'No concurrió',
}

export const ESTADO_TURNO_COLORS: Record<EstadoTurno, string> = {
  pendiente: '#F97316',
  confirmado: '#3B82F6',
  en_sala: '#A855F7',
  atendido: '#22C55E',
  cancelado: '#EF4444',
  no_concurrio: '#9CA3AF',
}

export const TIPO_CONSULTA_COLORS: Record<TipoConsulta, string> = {
  primera_vez: '#8B5CF6',
  control: '#3B82F6',
  tratamiento: '#00A8C6',
  urgencia: '#EF4444',
  extraccion: '#F97316',
  ortodoncia: '#EC4899',
  otro: '#6B7280',
}

export const ESTADO_PIEZA_LABELS: Record<EstadoPieza, string> = {
  sana: 'Sana',
  caries: 'Caries',
  obturada: 'Obturada',
  obturada_caries: 'Obturada con caries',
  corona: 'Corona',
  ausente: 'Ausente/Extraída',
  implante: 'Implante',
  endodoncia: 'Endodoncia',
  en_tratamiento: 'En tratamiento',
  fractura: 'Fractura',
}

export const ESTADO_PIEZA_COLORS: Record<EstadoPieza, string> = {
  sana: '#FFFFFF',
  caries: '#EF4444',
  obturada: '#3B82F6',
  obturada_caries: '#8B5CF6',
  corona: '#EAB308',
  ausente: '#1F2937',
  implante: '#6B7280',
  endodoncia: '#DC2626',
  en_tratamiento: '#F97316',
  fractura: '#B91C1C',
}
