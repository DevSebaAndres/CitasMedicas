import { useEffect, useState } from 'react'
import { format, parseISO, differenceInDays } from 'date-fns'
import { es } from 'date-fns/locale'
import toast from 'react-hot-toast'

export default function BackupPage() {
  const [backups, setBackups] = useState<any[]>([])
  const [lastBackup, setLastBackup] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    const [listRes, lastRes] = await Promise.all([
      window.api.backup.getBackupList(),
      window.api.backup.getLastBackupDate(),
    ])
    if (listRes.success) setBackups(listRes.data ?? [])
    if (lastRes.success) setLastBackup(lastRes.date ?? null)
  }

  const handleBackup = async () => {
    setLoading(true)
    const t = toast.loading('Creando respaldo...')
    const res = await window.api.backup.createBackup()
    toast.dismiss(t)
    setLoading(false)
    if (res.success) {
      toast.success(`Respaldo creado: ${res.path}`)
      loadData()
    } else {
      toast.error(res.error || 'Error al crear respaldo')
    }
  }

  const daysSinceBackup = lastBackup ? differenceInDays(new Date(), parseISO(lastBackup)) : null

  const formatSize = (bytes: number) => {
    if (bytes > 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
    return `${(bytes / 1024).toFixed(0)} KB`
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="text-xl font-bold text-dark-300">Respaldo y Restauración</h1>
        <button id="btn-create-backup" onClick={handleBackup} disabled={loading} className="btn-primary">
          💾 {loading ? 'Creando respaldo...' : 'Crear respaldo ahora'}
        </button>
      </div>

      <div className="page-content space-y-5">
        {/* Status card */}
        <div className={`card p-5 flex items-center gap-5 ${daysSinceBackup !== null && daysSinceBackup > 2 ? 'border-amber-300' : ''}`}>
          <div className={`w-14 h-14 rounded-full flex items-center justify-center text-3xl ${lastBackup ? 'bg-green-100' : 'bg-red-100'}`}>
            {lastBackup ? '✅' : '⚠️'}
          </div>
          <div>
            <p className="font-bold text-dark-300 text-lg">
              {lastBackup
                ? `Último respaldo: ${format(parseISO(lastBackup), "d 'de' MMMM yyyy, HH:mm", { locale: es })}`
                : 'Nunca se realizó un respaldo'}
            </p>
            <p className="text-sm text-gray-500">
              {daysSinceBackup !== null
                ? daysSinceBackup === 0 ? 'Hoy' : `Hace ${daysSinceBackup} día${daysSinceBackup !== 1 ? 's' : ''}`
                : 'Se recomienda hacer un respaldo diario'}
            </p>
            {daysSinceBackup !== null && daysSinceBackup > 2 && (
              <p className="text-amber-600 font-medium text-sm mt-1">⚠ Han pasado más de 2 días sin respaldo</p>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="card p-5">
          <h3 className="font-semibold text-dark-300 mb-3">¿Qué incluye el respaldo?</h3>
          <div className="grid grid-cols-3 gap-4 text-sm text-gray-600">
            {[
              { icon: '🗄️', title: 'Base de datos', desc: 'Pacientes, turnos, HCO, presupuestos, pagos, usuarios' },
              { icon: '🩻', title: 'Imágenes y radiografías', desc: 'Todos los archivos adjuntos de la historia clínica' },
              { icon: '📦', title: 'Formato ZIP cifrado', desc: 'Comprimido y rotación automática de las últimas 14 copias' },
            ].map(item => (
              <div key={item.title} className="flex gap-3">
                <span className="text-2xl shrink-0">{item.icon}</span>
                <div>
                  <p className="font-medium text-dark-300">{item.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Backup list */}
        <div className="card">
          <div className="card-header">
            <h3 className="font-semibold text-dark-300">Historial de respaldos ({backups.length}/14)</h3>
          </div>
          {backups.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <p className="text-4xl mb-2">📂</p>
              <p>Sin respaldos anteriores</p>
            </div>
          ) : (
            <div className="divide-y divide-surface-100">
              {backups.map((b, i) => (
                <div key={i} className="flex items-center justify-between px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">💾</span>
                    <div>
                      <p className="text-sm font-medium text-dark-300">{b.name}</p>
                      <p className="text-xs text-gray-400">
                        {format(parseISO(b.mtime), "d MMM yyyy HH:mm", { locale: es })} · {formatSize(b.size)}
                      </p>
                    </div>
                  </div>
                  <button onClick={() => window.api.shell.openPath(b.path)} className="btn-ghost text-xs py-1">
                    📂 Abrir carpeta
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Restore warning */}
        <div className="alert-warning">
          <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
          <div>
            <p className="font-semibold">Restauración</p>
            <p className="text-sm">Para restaurar un respaldo, contacte al administrador del sistema. La restauración reemplaza todos los datos actuales.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
