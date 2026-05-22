import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

export default function SettingsPage() {
  const [users, setUsers] = useState<any[]>([])
  const [aranceles, setAranceles] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<'usuarios' | 'aranceles' | 'consultorio'>('usuarios')
  const [showUserForm, setShowUserForm] = useState(false)
  const [editUser, setEditUser] = useState<any>(null)
  const [userForm, setUserForm] = useState({ nombre: '', apellido: '', username: '', password: '', rol: 'odontologo', matricula: '', email: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadUsers()
    loadAranceles()
  }, [])

  const loadUsers = async () => {
    const res = await window.api.auth.getUsers()
    if (res.success) setUsers(res.data ?? [])
  }

  const loadAranceles = async () => {
    const res = await window.api.budgets.getAranceles()
    if (res.success) setAranceles(res.data ?? [])
  }

  const openUserForm = (user?: any) => {
    setEditUser(user ?? null)
    setUserForm(user
      ? { nombre: user.nombre, apellido: user.apellido, username: user.username, password: '', rol: user.rol, matricula: user.matricula ?? '', email: user.email ?? '' }
      : { nombre: '', apellido: '', username: '', password: '', rol: 'odontologo', matricula: '', email: '' })
    setShowUserForm(true)
  }

  const handleSaveUser = async () => {
    if (!userForm.nombre || !userForm.apellido || !userForm.username) { toast.error('Completá nombre, apellido y usuario'); return }
    if (!editUser && !userForm.password) { toast.error('La contraseña es obligatoria para nuevos usuarios'); return }
    setSaving(true)
    const res = editUser
      ? await window.api.auth.updateUser({ ...userForm, id: editUser.id, activo: editUser.activo })
      : await window.api.auth.createUser(userForm)
    setSaving(false)
    if (res.success) {
      toast.success(editUser ? 'Usuario actualizado' : 'Usuario creado')
      setShowUserForm(false)
      loadUsers()
    } else {
      toast.error(res.error || 'Error')
    }
  }

  const updateArancel = async (id: number, costo: number) => {
    await window.api.budgets.updateArancel({ id, costo })
    toast.success('Arancel actualizado')
  }

  const ROL_LABELS: Record<string, string> = { administrador: 'Administrador', odontologo: 'Odontólogo', recepcionista: 'Recepcionista' }
  const ROL_COLORS: Record<string, string> = { administrador: 'bg-purple-100 text-purple-700', odontologo: 'bg-brand-100 text-brand-700', recepcionista: 'bg-green-100 text-green-700' }

  const grouped = aranceles.reduce((acc: any, a: any) => {
    if (!acc[a.categoria]) acc[a.categoria] = []
    acc[a.categoria].push(a)
    return acc
  }, {})

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="text-xl font-bold text-dark-300">⚙️ Configuración</h1>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col">
        {/* Tabs */}
        <div className="flex gap-1 px-5 pt-3 border-b border-surface-200 bg-white shrink-0">
          {[
            { key: 'usuarios', label: `👤 Usuarios (${users.length})` },
            { key: 'aranceles', label: `💰 Aranceles (${aranceles.length})` },
            { key: 'consultorio', label: '🏥 Consultorio' },
          ].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key as any)}
              className={`px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors ${activeTab === tab.key ? 'border-brand-500 text-brand-600 bg-brand-50' : 'border-transparent text-gray-500 hover:text-dark-300'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {/* Users tab */}
          {activeTab === 'usuarios' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button id="btn-new-user" onClick={() => openUserForm()} className="btn-primary">+ Nuevo usuario</button>
              </div>
              <div className="card overflow-hidden">
                <table className="w-full">
                  <thead className="bg-surface-50 border-b">
                    <tr>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Usuario</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Rol</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase hidden md:table-cell">Matrícula</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Estado</th>
                      <th className="px-5 py-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-100">
                    {users.map(u => (
                      <tr key={u.id} className="hover:bg-surface-50">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center">
                              <span className="text-xs font-bold text-brand-600">{u.nombre[0]}{u.apellido[0]}</span>
                            </div>
                            <div>
                              <p className="font-medium text-dark-300">{u.nombre} {u.apellido}</p>
                              <p className="text-xs text-gray-400">@{u.username}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <span className={`badge ${ROL_COLORS[u.rol]}`}>{ROL_LABELS[u.rol]}</span>
                        </td>
                        <td className="px-5 py-3 text-sm text-gray-500 hidden md:table-cell font-mono">{u.matricula || '—'}</td>
                        <td className="px-5 py-3">
                          <span className={`badge ${u.activo ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                            {u.activo ? 'Activo' : 'Inactivo'}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button onClick={() => openUserForm(u)} className="btn-ghost text-xs py-1">✏️ Editar</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Aranceles tab */}
          {activeTab === 'aranceles' && (
            <div className="space-y-4">
              <p className="text-sm text-gray-500">Editá los costos de cada procedimiento. Se usarán al generar presupuestos.</p>
              {Object.entries(grouped).map(([categoria, items]: [string, any]) => (
                <div key={categoria} className="card overflow-hidden">
                  <div className="card-header bg-surface-50">
                    <h3 className="font-semibold text-dark-300">{categoria}</h3>
                  </div>
                  <table className="w-full">
                    <thead>
                      <tr>
                        <th className="text-left px-4 py-2 text-xs text-gray-400">Código</th>
                        <th className="text-left px-4 py-2 text-xs text-gray-400">Descripción</th>
                        <th className="text-right px-4 py-2 text-xs text-gray-400">Costo ($)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-50">
                      {items.map((a: any) => (
                        <tr key={a.id}>
                          <td className="px-4 py-2 text-xs font-mono text-gray-500">{a.codigo}</td>
                          <td className="px-4 py-2 text-sm">{a.descripcion}</td>
                          <td className="px-4 py-2 text-right">
                            <input
                              type="number"
                              defaultValue={a.costo}
                              onBlur={e => updateArancel(a.id, Number(e.target.value))}
                              className="input-field text-right w-28 text-sm py-1"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )}

          {/* Consultorio tab */}
          {activeTab === 'consultorio' && (
            <div className="card max-w-lg">
              <div className="card-header">
                <h3 className="font-semibold text-dark-300">Datos del consultorio</h3>
              </div>
              <div className="card-body space-y-3">
                <p className="text-sm text-gray-500">Estos datos aparecerán en los PDFs de presupuestos generados.</p>
                {[
                  { key: 'consultorio_nombre', label: 'Nombre del consultorio' },
                  { key: 'consultorio_direccion', label: 'Dirección' },
                  { key: 'consultorio_telefono', label: 'Teléfono' },
                ].map(({ key, label }) => (
                  <div key={key} className="input-group">
                    <label className="input-label">{label}</label>
                    <input className="input-field" placeholder={label} />
                  </div>
                ))}
                <button className="btn-primary">Guardar datos</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* User form modal */}
      {showUserForm && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowUserForm(false)}>
          <div className="modal-box max-w-md animate-scale-in">
            <div className="card-header">
              <h2 className="font-bold text-dark-300">{editUser ? 'Editar' : 'Nuevo'} usuario</h2>
              <button onClick={() => setShowUserForm(false)} className="btn-ghost p-1">✕</button>
            </div>
            <div className="card-body space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="input-group">
                  <label className="input-label">Nombre *</label>
                  <input className="input-field" value={userForm.nombre} onChange={e => setUserForm(f => ({ ...f, nombre: e.target.value }))} />
                </div>
                <div className="input-group">
                  <label className="input-label">Apellido *</label>
                  <input className="input-field" value={userForm.apellido} onChange={e => setUserForm(f => ({ ...f, apellido: e.target.value }))} />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Usuario (login) *</label>
                <input className="input-field font-mono" value={userForm.username} onChange={e => setUserForm(f => ({ ...f, username: e.target.value }))} />
              </div>
              <div className="input-group">
                <label className="input-label">{editUser ? 'Nueva contraseña (dejar vacío para no cambiar)' : 'Contraseña *'}</label>
                <input type="password" className="input-field" value={userForm.password} onChange={e => setUserForm(f => ({ ...f, password: e.target.value }))} />
              </div>
              <div className="input-group">
                <label className="input-label">Rol *</label>
                <select className="input-field" value={userForm.rol} onChange={e => setUserForm(f => ({ ...f, rol: e.target.value }))}>
                  <option value="odontologo">Odontólogo</option>
                  <option value="recepcionista">Recepcionista</option>
                  <option value="administrador">Administrador</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="input-group">
                  <label className="input-label">Matrícula</label>
                  <input className="input-field" value={userForm.matricula} onChange={e => setUserForm(f => ({ ...f, matricula: e.target.value }))} />
                </div>
                <div className="input-group">
                  <label className="input-label">Email</label>
                  <input type="email" className="input-field" value={userForm.email} onChange={e => setUserForm(f => ({ ...f, email: e.target.value }))} />
                </div>
              </div>
            </div>
            <div className="card-header border-t border-b-0 justify-end gap-2">
              <button onClick={() => setShowUserForm(false)} className="btn-secondary">Cancelar</button>
              <button onClick={handleSaveUser} disabled={saving} className="btn-primary">
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
