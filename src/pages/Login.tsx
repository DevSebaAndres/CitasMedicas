import { useState, useEffect } from 'react'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'
import { RegisterModal } from '../components/RegisterModal'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showRegister, setShowRegister] = useState(false)
  const [users, setUsers] = useState<any[]>([])
  const { login } = useAuthStore()

  const loadUsers = async () => {
    const res = await window.api.auth.getUsers()
    if (res.success) setUsers(res.data ?? [])
  }

  useEffect(() => {
    loadUsers()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!username.trim()) {
      setError('Ingresá tu usuario')
      return
    }
    setLoading(true)
    try {
      const result = await window.api.auth.login({ username: username.trim(), password })
      if (result.success && result.user) {
        login(result.user)
        toast.success(`¡Bienvenido/a, ${result.user.nombre}!`)
      } else {
        setError(result.error || 'Credenciales incorrectas')
      }
    } catch {
      setError('Error al conectar con el sistema')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-screen w-screen flex overflow-hidden" style={{ background: 'linear-gradient(135deg, #00A8C6 0%, #006B7F 50%, #004a5a 100%)' }}>
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-[55%] flex-col items-center justify-center p-12 relative">
        {/* Decorative circles */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/5 rounded-full translate-x-1/3 translate-y-1/3" />
        <div className="absolute top-1/2 left-1/4 w-32 h-32 bg-white/5 rounded-full" />

        <div className="relative z-10 text-center">
          {/* Logo */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center shadow-2xl">
              <svg viewBox="0 0 60 70" className="w-12 h-12">
                <path d="M30 5 C20 5, 12 12, 10 20 C8 28, 12 35, 14 42 C16 48, 15 55, 18 60 C20 64, 24 65, 27 62 C29 60, 30 56, 30 56 C30 56, 31 60, 33 62 C36 65, 40 64, 42 60 C45 55, 44 48, 46 42 C48 35, 52 28, 50 20 C48 12, 40 5, 30 5 Z" fill="#00A8C6"/>
                <circle cx="18" cy="62" r="3" fill="#00A8C6"/>
                <circle cx="30" cy="66" r="3" fill="#00A8C6"/>
                <circle cx="42" cy="62" r="3" fill="#00A8C6"/>
                <line x1="18" y1="62" x2="30" y2="66" stroke="#00A8C6" strokeWidth="1.5"/>
                <line x1="30" y1="66" x2="42" y2="62" stroke="#00A8C6" strokeWidth="1.5"/>
              </svg>
            </div>
            <div className="text-left">
              <h1 className="text-4xl font-bold text-white">
                <span className="font-bold">Dental</span><span className="font-light">Consult</span>
              </h1>
              <p className="text-brand-200 text-lg font-medium">Pro</p>
            </div>
          </div>

          <p className="text-white/80 text-xl mb-12 max-w-sm mx-auto leading-relaxed">
            Gestión Integral de Consultorio Odontológico
          </p>

          {/* Feature bullets */}
          {[
            { icon: '🦷', text: 'Historia Clínica + Odontograma FDI' },
            { icon: '📅', text: 'Agenda multi-profesional compartida' },
            { icon: '💰', text: 'Presupuestos, pagos y obras sociales' },
            { icon: '🔒', text: '100% offline y seguro' },
          ].map((f, i) => (
            <div key={i} className="flex items-center gap-3 mb-3 text-left">
              <span className="text-xl">{f.icon}</span>
              <span className="text-white/90 text-sm">{f.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-white lg:rounded-l-3xl">
        <div className="w-full max-w-sm animate-fade-in">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-12 h-12 bg-brand-500 rounded-xl flex items-center justify-center">
              <svg viewBox="0 0 60 70" className="w-7 h-7">
                <path d="M30 5 C20 5, 12 12, 10 20 C8 28, 12 35, 14 42 C16 48, 15 55, 18 60 C20 64, 24 65, 27 62 C29 60, 30 56, 30 56 C30 56, 31 60, 33 62 C36 65, 40 64, 42 60 C45 55, 44 48, 46 42 C48 35, 52 28, 50 20 C48 12, 40 5, 30 5 Z" fill="white"/>
              </svg>
            </div>
            <span className="text-2xl font-bold text-dark-300">DentalConsult Pro</span>
          </div>

          <h2 className="text-2xl font-bold text-dark-300 mb-1">Iniciar sesión</h2>
          <p className="text-gray-500 text-sm mb-8">Ingresá tus credenciales para acceder</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="input-group">
              <label className="input-label">Usuario</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </span>
                <input
                  id="login-username"
                  type="text"
                  className="input-field pl-10"
                  placeholder="Ej: dr.gonzalez"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  autoComplete="username"
                  autoFocus
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Contraseña</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </span>
                <input
                  id="login-password"
                  type="password"
                  className="input-field pl-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>
            </div>

            {error && (
              <div className="alert-danger text-sm animate-fade-in">
                <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}

            <button
              id="login-submit"
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center py-3 text-base mt-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Ingresando...
                </>
              ) : (
                <>
                  Ingresar
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </>
              )}
            </button>
          </form>

          <div className="mt-4 text-center">
            <button 
              type="button" 
              onClick={() => setShowRegister(true)}
              className="text-sm text-brand-600 hover:text-brand-700 font-medium transition-colors"
            >
              ¿Nuevo en el sistema? Registrar Odontólogo
            </button>
          </div>

          {/* Demo credentials hint */}
          <div className="mt-8 p-4 bg-surface-50 rounded-xl border border-surface-200">
            <p className="text-xs font-semibold text-dark-200 mb-2">Usuarios registrados:</p>
            <div className="space-y-1">
              {users.map(u => (
                <button
                  key={u.username}
                  type="button"
                  onClick={() => { 
                    setUsername(u.username); 
                    setPassword(''); 
                    document.getElementById('login-password')?.focus();
                  }}
                  className="w-full flex items-center justify-between px-3 py-1.5 text-xs rounded-lg hover:bg-brand-50 hover:text-brand-700 text-gray-500 transition-colors text-left"
                >
                  <span className="font-mono font-medium">{u.username}</span>
                  <span className="badge bg-brand-100 text-brand-700 capitalize">{u.rol}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-xs text-gray-400 mt-6">
            DentalConsult Pro v1.0 · 100% Offline
          </p>
        </div>
      </div>

      {showRegister && (
        <RegisterModal 
          onClose={() => setShowRegister(false)}
          onSuccess={(newUsername) => {
            setShowRegister(false)
            setUsername(newUsername)
            setPassword('')
            document.getElementById('login-password')?.focus()
            loadUsers()
          }}
        />
      )}
    </div>
  )
}
