import { useState } from 'react'
import toast from 'react-hot-toast'

interface RegisterModalProps {
  onClose: () => void
  onSuccess: (username: string) => void
}

export function RegisterModal({ onClose, onSuccess }: RegisterModalProps) {
  const [form, setForm] = useState({
    nombre: '',
    apellido: '',
    username: '',
    password: '',
    matricula: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!form.nombre.trim() || !form.apellido.trim() || !form.username.trim() || !form.password.trim()) {
      setError('Por favor, completa todos los campos obligatorios.')
      return
    }

    setLoading(true)
    const payload = { ...form, rol: 'odontologo' }
    const res = await window.api.auth.createUser(payload)
    setLoading(false)

    if (res.success) {
      toast.success('Odontólogo registrado con éxito')
      onSuccess(form.username)
    } else {
      setError(res.error || 'Error al registrar odontólogo')
    }
  }

  const f = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }))
  }

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box max-w-md animate-scale-in">
        <div className="card-header">
          <h2 className="font-bold text-dark-300">Registrar Odontólogo</h2>
          <button onClick={onClose} className="btn-ghost p-1">✕</button>
        </div>

        <form onSubmit={handleRegister} className="card-body space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="input-group">
              <label className="input-label">Nombre *</label>
              <input autoFocus className="input-field" value={form.nombre} onChange={f('nombre')} />
            </div>
            <div className="input-group">
              <label className="input-label">Apellido *</label>
              <input className="input-field" value={form.apellido} onChange={f('apellido')} />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Nombre de usuario *</label>
            <input className="input-field" placeholder="Ej: dr.perez" value={form.username} onChange={f('username')} />
          </div>

          <div className="input-group">
            <label className="input-label">Contraseña *</label>
            <input type="password" className="input-field" value={form.password} onChange={f('password')} />
          </div>

          <div className="input-group">
            <label className="input-label">Matrícula (opcional)</label>
            <input className="input-field" placeholder="Ej: MN 12345" value={form.matricula} onChange={f('matricula')} />
          </div>

          {error && <p className="text-sm text-red-500 bg-red-50 p-2 rounded-lg">{error}</p>}

          <div className="pt-4 flex gap-2 justify-end">
            <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Registrando...' : 'Registrar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
