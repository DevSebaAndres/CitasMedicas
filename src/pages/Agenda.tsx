import { useEffect, useState, useCallback, useRef } from 'react'
import {
  format, startOfWeek, endOfWeek, addWeeks, subWeeks,
  addDays, isSameDay, parseISO, differenceInMinutes, setHours, setMinutes
} from 'date-fns'
import { es } from 'date-fns/locale'
import { useAuthStore } from '../store/authStore'
import type { Turno, EstadoTurno, TipoConsulta } from '../types'
import { ESTADO_TURNO_COLORS, ESTADO_TURNO_LABELS, TIPO_CONSULTA_COLORS, TIPO_CONSULTA_LABELS } from '../types'
import toast from 'react-hot-toast'

const HOUR_START = 8
const HOUR_END = 20
const SLOT_HEIGHT = 48 // px per hour

const DAY_NAMES = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB']

// ─── Modal: Nuevo / Editar turno ───────────────────────────────────────────────
interface TurnoModalProps {
  turno?: Partial<Turno>
  defaultDate?: string
  defaultHour?: string
  defaultOdontologo?: number
  odontologos: any[]
  pacientes: any[]
  onSave: () => void
  onClose: () => void
  onDelete?: (turno: Turno) => void
}

function TurnoModal({ turno, defaultDate, defaultHour, defaultOdontologo, odontologos, pacientes, onSave, onClose, onDelete }: TurnoModalProps) {
  const { user } = useAuthStore()
  const isEdit = !!turno?.id
  const [form, setForm] = useState({
    odontologo_id: turno?.odontologo_id ?? defaultOdontologo ?? (user?.rol === 'odontologo' ? user.id : odontologos[0]?.id) ?? '',
    paciente_id: turno?.paciente_id ?? '',
    fecha: turno?.fecha ?? defaultDate ?? format(new Date(), 'yyyy-MM-dd'),
    hora_inicio: turno?.hora_inicio ?? defaultHour ?? '09:00',
    duracion: turno?.duracion_minutos ?? 30,
    tipo_consulta: turno?.tipo_consulta ?? 'control',
    estado: turno?.estado ?? 'pendiente',
    notas: turno?.notas ?? '',
  })
  const [searchPaciente, setSearchPaciente] = useState(
    turno?.paciente_id ? `${turno.paciente_nombre} ${turno.paciente_apellido}` : ''
  )
  const [filteredPacientes, setFilteredPacientes] = useState<any[]>([])
  const [saving, setSaving] = useState(false)

  const calcHoraFin = () => {
    const [h, m] = form.hora_inicio.split(':').map(Number)
    const totalMin = h * 60 + m + Number(form.duracion)
    return `${String(Math.floor(totalMin / 60)).padStart(2, '0')}:${String(totalMin % 60).padStart(2, '0')}`
  }

  const searchPatients = useCallback(async (q: string) => {
    if (!q.trim()) { setFilteredPacientes([]); return }
    const res = await window.api.patients.getAll(q)
    if (res.success) setFilteredPacientes(res.data?.slice(0, 8) ?? [])
  }, [])

  useEffect(() => {
    const t = setTimeout(() => searchPatients(searchPaciente), 200)
    return () => clearTimeout(t)
  }, [searchPaciente])

  const handleSave = async () => {
    if (!form.odontologo_id || !form.paciente_id || !form.fecha || !form.hora_inicio) {
      toast.error('Completá los campos obligatorios')
      return
    }
    setSaving(true)
    const payload = {
      ...form,
      hora_fin: calcHoraFin(),
      creado_por: user?.id,
      modificado_por: user?.id,
    }
    const res = isEdit
      ? await window.api.agenda.update({ ...payload, id: turno!.id })
      : await window.api.agenda.create(payload)
    setSaving(false)
    if (res.success) {
      toast.success(isEdit ? 'Turno actualizado' : 'Turno agendado')
      onSave()
    } else {
      toast.error(res.error || 'Error al guardar')
    }
  }

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box max-w-lg animate-scale-in">
        <div className="card-header">
          <h2 className="font-bold text-dark-300">{isEdit ? 'Editar turno' : 'Nuevo turno'}</h2>
          <button onClick={onClose} className="btn-ghost p-1">✕</button>
        </div>
        <div className="card-body space-y-4">
          {/* Odontólogo */}
          <div className="input-group">
            <label className="input-label">Odontólogo *</label>
            <select className="input-field" value={form.odontologo_id} onChange={e => setForm(f => ({ ...f, odontologo_id: Number(e.target.value) }))}>
              <option value="">Seleccionar...</option>
              {odontologos.map(o => <option key={o.id} value={o.id}>Dr/a. {o.nombre} {o.apellido}</option>)}
            </select>
          </div>
          {/* Paciente */}
          <div className="input-group relative">
            <label className="input-label">Paciente *</label>
            <input className="input-field" placeholder="Buscar por nombre o DNI..." value={searchPaciente}
              onChange={e => { setSearchPaciente(e.target.value); setForm(f => ({ ...f, paciente_id: '' })) }} />
            {filteredPacientes.length > 0 && !form.paciente_id && (
              <div className="absolute top-full left-0 right-0 bg-white border border-surface-200 rounded-lg shadow-lg z-10 mt-1 max-h-48 overflow-y-auto">
                {filteredPacientes.map(p => (
                  <button key={p.id} className="w-full text-left px-3 py-2 hover:bg-brand-50 text-sm"
                    onClick={() => { setForm(f => ({ ...f, paciente_id: p.id })); setSearchPaciente(`${p.nombre} ${p.apellido}`) }}>
                    <span className="font-medium">{p.apellido}, {p.nombre}</span>
                    <span className="text-gray-400 ml-2 text-xs">DNI: {p.dni}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          {/* Fecha y hora */}
          <div className="grid grid-cols-3 gap-3">
            <div className="input-group col-span-1">
              <label className="input-label">Fecha *</label>
              <input type="date" className="input-field" value={form.fecha} onChange={e => setForm(f => ({ ...f, fecha: e.target.value }))} />
            </div>
            <div className="input-group">
              <label className="input-label">Hora inicio *</label>
              <input type="time" className="input-field" value={form.hora_inicio} onChange={e => setForm(f => ({ ...f, hora_inicio: e.target.value }))} />
            </div>
            <div className="input-group">
              <label className="input-label">Duración</label>
              <select className="input-field" value={form.duracion} onChange={e => setForm(f => ({ ...f, duracion: Number(e.target.value) }))}>
                {[15, 20, 30, 45, 60, 90, 120].map(d => <option key={d} value={d}>{d} min</option>)}
              </select>
            </div>
          </div>
          <p className="text-xs text-gray-400">Hora fin estimada: <strong>{calcHoraFin()}</strong></p>
          {/* Tipo consulta */}
          <div className="grid grid-cols-2 gap-3">
            <div className="input-group">
              <label className="input-label">Tipo de consulta</label>
              <select className="input-field" value={form.tipo_consulta} onChange={e => setForm(f => ({ ...f, tipo_consulta: e.target.value as TipoConsulta }))}>
                {Object.entries(TIPO_CONSULTA_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            {isEdit && (
              <div className="input-group">
                <label className="input-label">Estado</label>
                <select className="input-field" value={form.estado} onChange={e => setForm(f => ({ ...f, estado: e.target.value as EstadoTurno }))}>
                  {Object.entries(ESTADO_TURNO_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
            )}
          </div>
          {/* Notes */}
          <div className="input-group">
            <label className="input-label">Notas internas</label>
            <textarea className="input-field resize-none" rows={2} value={form.notas} onChange={e => setForm(f => ({ ...f, notas: e.target.value }))} />
          </div>
        </div>
        <div className="card-header border-t border-b-0 justify-between gap-2">
          {isEdit && turno && onDelete ? (
            <button type="button" onClick={() => onDelete(turno as Turno)} className="btn-danger text-xs px-3">
              Cancelar turno
            </button>
          ) : <div />}
          <div className="flex gap-2">
            <button onClick={onClose} className="btn-secondary">Cerrar</button>
            <button id="btn-save-turno" onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Agendar turno'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Main Agenda Page ──────────────────────────────────────────────────────────
export default function AgendaPage() {
  const { user } = useAuthStore()
  const [currentWeek, setCurrentWeek] = useState(new Date())
  const [view, setView] = useState<'week' | 'day'>('week')
  const [turnos, setTurnos] = useState<Turno[]>([])
  const [odontologos, setOdontologos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editTurno, setEditTurno] = useState<Turno | null>(null)
  const [draggedTurno, setDraggedTurno] = useState<Turno | null>(null)
  const [defaultSlot, setDefaultSlot] = useState<{ date: string; hour: string; odontologoId: number } | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 })
  const weekDays = Array.from({ length: 6 }, (_, i) => addDays(weekStart, i))
  const hours = Array.from({ length: HOUR_END - HOUR_START }, (_, i) => HOUR_START + i)

  useEffect(() => {
    loadOdontologos()
  }, [])

  useEffect(() => {
    loadTurnos()
  }, [currentWeek])

  useEffect(() => {
    // Scroll to 8am on mount
    setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = 0
      }
    }, 100)
  }, [])

  const loadOdontologos = async () => {
    const res = await window.api.auth.getUsers()
    if (res.success) {
      setOdontologos(res.data?.filter(u => u.rol === 'odontologo') ?? [])
    }
  }

  const loadTurnos = async () => {
    setLoading(true)
    const start = format(weekStart, 'yyyy-MM-dd')
    const end = format(addDays(weekStart, 6), 'yyyy-MM-dd')
    const res = await window.api.agenda.getWeek(start, end)
    if (res.success) setTurnos(res.data ?? [])
    setLoading(false)
  }

  const handleSlotClick = (date: Date, hour: number, odontologoId: number) => {
    setDefaultSlot({
      date: format(date, 'yyyy-MM-dd'),
      hour: `${String(hour).padStart(2, '0')}:00`,
      odontologoId,
    })
    setEditTurno(null)
    setShowModal(true)
  }

  const handleTurnoClick = (turno: Turno) => {
    setEditTurno(turno)
    setDefaultSlot(null)
    setShowModal(true)
  }

  const handleCancelTurno = async (turno: Turno) => {
    if (!confirm(`¿Cancelar turno de ${turno.paciente_nombre} ${turno.paciente_apellido}?`)) return
    const res = await window.api.agenda.cancel({ id: turno.id, modificado_por: user?.id })
    if (res.success) {
      toast.success('Turno cancelado')
      setShowModal(false)
      loadTurnos()
    } else {
      toast.error(res.error || 'Error')
    }
  }

  const handleDrop = async (e: React.DragEvent, targetDay: Date, targetHour: number, targetOdontologoId: number) => {
    e.preventDefault()
    if (!draggedTurno) return
    
    const newFecha = format(targetDay, 'yyyy-MM-dd')
    const newHoraInicio = `${String(targetHour).padStart(2, '0')}:00`
    if (draggedTurno.fecha === newFecha && draggedTurno.hora_inicio === newHoraInicio) return

    // Calculate original duration
    const [h, m] = draggedTurno.hora_inicio.split(':').map(Number)
    const [hf, mf] = draggedTurno.hora_fin.split(':').map(Number)
    const durationMin = (hf - h) * 60 + (mf - m)

    // Calculate new end time
    const totalNewMin = (targetHour * 60) + durationMin
    const newHoraFin = `${String(Math.floor(totalNewMin / 60)).padStart(2, '0')}:${String(totalNewMin % 60).padStart(2, '0')}`

    // Optimistic UI update or just wait for DB
    const res = await window.api.agenda.update({
      ...draggedTurno, // Include all existing fields
      id: draggedTurno.id,
      fecha: newFecha,
      hora_inicio: newHoraInicio,
      hora_fin: newHoraFin,
      odontologo_id: targetOdontologoId,
      modificado_por: user?.id,
      duracion: durationMin // Ensure duration is passed as duracion
    })

    if (res.success) {
      toast.success('Turno reprogramado')
      loadTurnos()
    } else {
      toast.error(res.error || 'Error al reprogramar')
    }
    setDraggedTurno(null)
  }

  const getTurnosForDayOdontologo = (day: Date, odontologoId: number) =>
    turnos.filter(t => t.fecha === format(day, 'yyyy-MM-dd') && t.odontologo_id === odontologoId)

  const getEventStyle = (turno: Turno) => {
    const [h, m] = turno.hora_inicio.split(':').map(Number)
    const [hf, mf] = turno.hora_fin.split(':').map(Number)
    const startMin = (h - HOUR_START) * 60 + m
    const durationMin = (hf - h) * 60 + (mf - m)
    const top = (startMin / 60) * SLOT_HEIGHT
    const height = Math.max((durationMin / 60) * SLOT_HEIGHT - 2, 20)
    return { top, height }
  }

  // Current time indicator position
  const now = new Date()
  const currentTimePos = ((now.getHours() - HOUR_START) * 60 + now.getMinutes()) / 60 * SLOT_HEIGHT
  const isToday = (day: Date) => isSameDay(day, new Date())

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-dark-300">Agenda</h1>
          <div className="flex items-center gap-1 bg-surface-100 rounded-lg p-1">
            <button onClick={() => setView('week')} className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${view === 'week' ? 'bg-white text-dark-300 shadow-sm' : 'text-gray-500'}`}>Semana</button>
            <button onClick={() => setView('day')} className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${view === 'day' ? 'bg-white text-dark-300 shadow-sm' : 'text-gray-500'}`}>Día</button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Week navigation */}
          <button onClick={() => setCurrentWeek(w => subWeeks(w, 1))} className="btn-ghost p-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <button onClick={() => setCurrentWeek(new Date())} className="btn-secondary text-sm px-3 py-1.5">
            Hoy
          </button>
          <span className="text-sm font-medium text-dark-300 min-w-40 text-center">
            {format(weekStart, "d 'de' MMM", { locale: es })} — {format(addDays(weekStart, 5), "d 'de' MMM yyyy", { locale: es })}
          </span>
          <button onClick={() => setCurrentWeek(w => addWeeks(w, 1))} className="btn-ghost p-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </button>
          <button id="btn-new-turno" onClick={() => { setEditTurno(null); setDefaultSlot(null); setShowModal(true) }} className="btn-primary ml-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Nuevo turno
          </button>
        </div>
      </div>

      {/* Calendar grid */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {/* Column headers */}
        <div className="flex border-b border-surface-200 bg-white shrink-0">
          <div className="w-14 shrink-0" />
          {weekDays.map((day, i) => (
            <div key={i} className={`flex-1 text-center py-2 text-sm border-l border-surface-100 ${isToday(day) ? 'bg-brand-50' : ''}`}>
              <p className={`text-xs font-medium uppercase tracking-wide ${isToday(day) ? 'text-brand-600' : 'text-gray-400'}`}>{DAY_NAMES[i]}</p>
              <p className={`text-base font-bold ${isToday(day) ? 'text-brand-600' : 'text-dark-300'}`}>{format(day, 'd')}</p>
            </div>
          ))}
        </div>

        {/* Scrollable grid */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="flex">
            {/* Hour labels */}
            <div className="w-14 shrink-0">
              {hours.map(h => (
                <div key={h} style={{ height: SLOT_HEIGHT }} className="flex items-start justify-end pr-2 pt-0.5">
                  <span className="text-xs text-gray-400 font-medium">{String(h).padStart(2, '0')}:00</span>
                </div>
              ))}
            </div>

            {/* Days */}
            {weekDays.map((day, di) => {
              const dayTurnos = turnos.filter(t => t.fecha === format(day, 'yyyy-MM-dd'))
              return (
                <div
                  key={di}
                  className={`flex-1 border-l border-surface-100 relative ${isToday(day) ? 'bg-brand-50/30' : ''}`}
                  style={{ minWidth: 0 }}
                >
                  {/* Today line */}
                  {isToday(day) && (
                    <div className="time-indicator" style={{ top: Math.max(0, currentTimePos) }} />
                  )}

                  {/* Hour slots */}
                  {hours.map(h => (
                    <div
                      key={h}
                      className={`agenda-slot transition-colors ${draggedTurno ? 'hover:bg-brand-50 border-dashed border border-brand-200/50' : ''}`}
                      style={{ height: SLOT_HEIGHT }}
                      onClick={() => handleSlotClick(day, h, odontologos[0]?.id)}
                      onDragOver={e => {
                        e.preventDefault()
                        e.dataTransfer.dropEffect = 'move'
                      }}
                      onDrop={e => handleDrop(e, day, h, odontologos[0]?.id)}
                    />
                  ))}

                  {/* Events */}
                  {dayTurnos.map(turno => {
                    const { top, height } = getEventStyle(turno)
                    const color = turno.es_bloqueo ? '#9CA3AF' : TIPO_CONSULTA_COLORS[turno.tipo_consulta]
                    const statusColor = ESTADO_TURNO_COLORS[turno.estado]
                    return (
                      <div
                        key={turno.id}
                        className={`agenda-event ${draggedTurno?.id === turno.id ? 'opacity-50' : 'opacity-100'} cursor-move`}
                        draggable={true}
                        onDragStart={e => {
                          e.dataTransfer.setData('text/plain', turno.id.toString())
                          setDraggedTurno(turno)
                        }}
                        onDragEnd={() => setDraggedTurno(null)}
                        style={{
                          top: top + 1,
                          height,
                          left: 2,
                          right: 2,
                          backgroundColor: color + '20',
                          borderLeftColor: statusColor,
                        }}
                        onClick={e => { e.stopPropagation(); handleTurnoClick(turno) }}
                      >
                        <p className="font-semibold text-dark-400 truncate leading-tight" style={{ fontSize: 10 }}>
                          {turno.es_bloqueo ? turno.descripcion_bloqueo : `${turno.paciente_apellido}, ${turno.paciente_nombre}`}
                        </p>
                        {height > 28 && (
                          <p className="text-gray-500 truncate" style={{ fontSize: 10 }}>
                            {turno.es_bloqueo ? 'Bloqueado' : TIPO_CONSULTA_LABELS[turno.tipo_consulta]}
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="px-5 py-2 bg-white border-t border-surface-200 flex items-center gap-4 flex-wrap shrink-0">
        <span className="text-xs text-gray-400 font-medium">Estados:</span>
        {Object.entries(ESTADO_TURNO_LABELS).map(([k, v]) => (
          <div key={k} className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ESTADO_TURNO_COLORS[k as EstadoTurno] }} />
            <span className="text-xs text-gray-500">{v}</span>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <TurnoModal
          turno={editTurno ?? undefined}
          defaultDate={defaultSlot?.date}
          defaultHour={defaultSlot?.hour}
          defaultOdontologo={defaultSlot?.odontologoId}
          odontologos={odontologos}
          pacientes={[]}
          onSave={() => { setShowModal(false); loadTurnos() }}
          onClose={() => setShowModal(false)}
          onDelete={handleCancelTurno}
        />
      )}
    </div>
  )
}
