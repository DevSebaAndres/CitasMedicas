import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { useAuthStore } from '../store/authStore'
import type { Turno } from '../types'
import { ESTADO_TURNO_COLORS, ESTADO_TURNO_LABELS, TIPO_CONSULTA_LABELS } from '../types'
import toast from 'react-hot-toast'

export default function Dashboard() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [data, setData] = useState<{ turnos: Turno[]; stats: any } | null>(null)
  const [backupAlert, setBackupAlert] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const dbDateStr = format(new Date(), 'yyyy-MM-dd')
      const [summaryRes, backupRes] = await Promise.all([
        window.api.agenda.getTodaySummary(dbDateStr),
        window.api.backup.getLastBackupDate(),
      ])
      if (summaryRes.success) setData(summaryRes.data)
      if (backupRes.success && backupRes.date) {
        const lastBackup = new Date(backupRes.date)
        const diffDays = (Date.now() - lastBackup.getTime()) / (1000 * 60 * 60 * 24)
        setBackupAlert(diffDays > 2)
      } else {
        setBackupAlert(true)
      }
    } finally {
      setLoading(false)
    }
  }

  const today = format(new Date(), "EEEE d 'de' MMMM yyyy", { locale: es })
  const todayStr = today.charAt(0).toUpperCase() + today.slice(1)

  const statCards = [
    { label: 'Total turnos', value: data?.stats?.total ?? 0, color: 'bg-brand-500', icon: '📅' },
    { label: 'Confirmados', value: data?.stats?.confirmados ?? 0, color: 'bg-blue-500', icon: '✅' },
    { label: 'Atendidos', value: data?.stats?.atendidos ?? 0, color: 'bg-green-500', icon: '🦷' },
    { label: 'Cancelados', value: data?.stats?.cancelados ?? 0, color: 'bg-red-400', icon: '❌' },
  ]

  const handleQuickBackup = async () => {
    const t = toast.loading('Creando respaldo...')
    const res = await window.api.backup.createBackup()
    toast.dismiss(t)
    if (res.success) {
      toast.success('Respaldo creado exitosamente')
      setBackupAlert(false)
    } else {
      toast.error(res.error || 'Error al crear respaldo')
    }
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="text-xl font-bold text-dark-300">Resumen del día</h1>
          <p className="text-sm text-gray-500 capitalize">{todayStr}</p>
        </div>
        <div className="flex items-center gap-2">
          <button id="btn-new-appointment" onClick={() => navigate('/agenda')} className="btn-primary">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Nuevo turno
          </button>
          <button id="btn-search-patient" onClick={() => navigate('/pacientes')} className="btn-secondary">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            Buscar paciente
          </button>
        </div>
      </div>

      <div className="page-content space-y-6">
        {/* Backup alert */}
        {backupAlert && (
          <div className="alert-warning animate-fade-in">
            <svg className="w-5 h-5 shrink-0 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span className="flex-1 text-sm">
              <strong>Atención:</strong> No se realizó un respaldo en los últimos 2 días.
            </span>
            <button onClick={handleQuickBackup} className="text-sm font-medium text-amber-700 hover:text-amber-900 underline">
              Crear ahora
            </button>
          </div>
        )}

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map(s => (
            <div key={s.label} className="card p-4 flex items-center gap-4">
              <div className={`w-12 h-12 ${s.color} rounded-xl flex items-center justify-center text-xl`}>
                {s.icon}
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">{s.label}</p>
                <p className="text-2xl font-bold text-dark-300">{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Today's appointments */}
        <div className="card">
          <div className="card-header">
            <h2 className="font-semibold text-dark-300">Turnos de hoy</h2>
            <button onClick={() => navigate('/agenda')} className="text-sm text-brand-500 hover:text-brand-600 font-medium">
              Ver agenda completa →
            </button>
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-400">
              <div className="animate-spin w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full mx-auto mb-2" />
              Cargando...
            </div>
          ) : !data?.turnos?.length ? (
            <div className="p-8 text-center text-gray-400">
              <p className="text-4xl mb-2">📅</p>
              <p className="font-medium">No hay turnos para hoy</p>
            </div>
          ) : (
            <div className="divide-y divide-surface-100">
              {data.turnos.map((turno, i) => (
                <div key={turno.id} className={`flex items-center gap-4 px-5 py-3 hover:bg-surface-50 transition-colors animate-fade-in`} style={{ animationDelay: `${i * 30}ms` }}>
                  {/* Time */}
                  <div className="w-14 text-center shrink-0">
                    <p className="text-sm font-bold text-dark-300">{turno.hora_inicio}</p>
                    <p className="text-xs text-gray-400">{turno.hora_fin}</p>
                  </div>

                  {/* Status dot */}
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: ESTADO_TURNO_COLORS[turno.estado] }} />

                  {/* Patient */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-dark-300 truncate">
                      {turno.paciente_nombre} {turno.paciente_apellido}
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {turno.odontologo_nombre} {turno.odontologo_apellido} · {TIPO_CONSULTA_LABELS[turno.tipo_consulta]}
                    </p>
                  </div>

                  {/* Status badge */}
                  <span
                    className="badge shrink-0 text-white text-xs"
                    style={{ backgroundColor: ESTADO_TURNO_COLORS[turno.estado] }}
                  >
                    {ESTADO_TURNO_LABELS[turno.estado]}
                  </span>

                  {/* Quick action */}
                  <button
                    onClick={() => navigate(`/pacientes/${turno.paciente_id}`)}
                    className="btn-ghost text-xs py-1 px-2 shrink-0"
                  >
                    Ver paciente
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick access cards */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { title: 'Nuevo paciente', desc: 'Registrar ficha nueva', icon: '👤', action: () => navigate('/pacientes?new=1'), color: 'text-brand-500' },
            { title: 'Ir a agenda', desc: 'Vista semanal / diaria', icon: '📆', action: () => navigate('/agenda'), color: 'text-blue-500' },
            { title: 'Registrar pago', desc: 'Cobro rápido', icon: '💵', action: () => navigate('/presupuestos'), color: 'text-green-500' },
          ].map(card => (
            <button key={card.title} onClick={card.action} className="card p-4 text-left hover:shadow-md transition-shadow group">
              <p className={`text-3xl mb-3 group-hover:scale-110 transition-transform inline-block`}>{card.icon}</p>
              <p className={`font-semibold ${card.color}`}>{card.title}</p>
              <p className="text-xs text-gray-500 mt-0.5">{card.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
