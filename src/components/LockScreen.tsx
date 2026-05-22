import { useState } from 'react'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

export default function LockScreen() {
  const { user, unlock, logout } = useAuthStore()
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!password) return
    setLoading(true)
    setError('')
    try {
      const result = await window.api.auth.login({ username: user!.username, password })
      if (result.success) {
        unlock()
        setPassword('')
      } else {
        setError('Contraseña incorrecta')
      }
    } catch {
      setError('Error al verificar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-screen w-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #00A8C6 0%, #006B7F 100%)' }}>
      <div className="bg-white rounded-2xl shadow-modal p-8 w-full max-w-sm text-center animate-scale-in">
        {/* Avatar */}
        <div className="w-16 h-16 rounded-full bg-brand-100 flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl font-bold text-brand-600">
            {user?.nombre?.[0]}{user?.apellido?.[0]}
          </span>
        </div>

        {/* Lock icon */}
        <div className="flex items-center justify-center gap-2 mb-1">
          <svg className="w-4 h-4 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"/>
          </svg>
          <span className="text-sm text-gray-500 font-medium">Sesión bloqueada</span>
        </div>

        <h3 className="text-lg font-bold text-dark-300 mb-1">{user?.nombre} {user?.apellido}</h3>
        <p className="text-sm text-gray-400 mb-6">Ingresá tu contraseña para continuar</p>

        <form onSubmit={handleUnlock} className="space-y-4">
          <input
            type="password"
            className="input-field text-center"
            placeholder="Contraseña"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoFocus
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5">
            {loading ? 'Verificando...' : 'Desbloquear'}
          </button>
        </form>

        <button onClick={logout} className="mt-4 text-xs text-gray-400 hover:text-red-500 transition-colors">
          Cambiar de usuario
        </button>
      </div>
    </div>
  )
}
