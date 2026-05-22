import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

export default function InsurancePage() {
  const [insurances, setInsurances] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<any>(null)
  const [form, setForm] = useState({ nombre: '', codigo: '', telefono: '', condiciones: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadInsurances() }, [])

  const loadInsurances = async () => {
    const res = await window.api.insurance.getAll()
    if (res.success) setInsurances(res.data ?? [])
  }

  const openForm = (item?: any) => {
    setEditItem(item ?? null)
    setForm(item ? { nombre: item.nombre, codigo: item.codigo ?? '', telefono: item.telefono ?? '', condiciones: item.condiciones ?? '' } : { nombre: '', codigo: '', telefono: '', condiciones: '' })
    setShowForm(true)
  }

  const handleSave = async () => {
    if (!form.nombre.trim()) { toast.error('El nombre es obligatorio'); return }
    setSaving(true)
    const res = editItem
      ? await window.api.insurance.update({ ...form, id: editItem.id })
      : await window.api.insurance.create(form)
    setSaving(false)
    if (res.success) {
      toast.success(editItem ? 'Obra social actualizada' : 'Obra social creada')
      setShowForm(false)
      loadInsurances()
    } else {
      toast.error(res.error || 'Error')
    }
  }

  const handleDelete = async (id: number, nombre: string) => {
    if (!confirm(`¿Eliminar ${nombre}?`)) return
    const res = await window.api.insurance.delete(id)
    if (res.success) { toast.success('Eliminada'); loadInsurances() }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="text-xl font-bold text-dark-300">Obras Sociales</h1>
        <button id="btn-new-insurance" onClick={() => openForm()} className="btn-primary">+ Nueva obra social</button>
      </div>

      <div className="page-content">
        <div className="card overflow-hidden">
          {insurances.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <p className="text-5xl mb-2">🏥</p>
              <p className="font-medium">Sin obras sociales registradas</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-surface-50 border-b border-surface-200">
                <tr>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Nombre</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Código</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Teléfono</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100">
                {insurances.map(ins => (
                  <tr key={ins.id} className="hover:bg-surface-50">
                    <td className="px-5 py-3 font-medium text-dark-300">{ins.nombre}</td>
                    <td className="px-5 py-3 text-sm text-gray-500 font-mono">{ins.codigo || '—'}</td>
                    <td className="px-5 py-3 text-sm text-gray-500">{ins.telefono || '—'}</td>
                    <td className="px-5 py-3 text-right flex gap-2 justify-end">
                      <button onClick={() => openForm(ins)} className="btn-ghost text-xs py-1">✏️ Editar</button>
                      <button onClick={() => handleDelete(ins.id, ins.nombre)} className="btn-ghost text-xs py-1 text-red-400">🗑 Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showForm && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal-box max-w-md animate-scale-in">
            <div className="card-header">
              <h2 className="font-bold text-dark-300">{editItem ? 'Editar' : 'Nueva'} obra social</h2>
              <button onClick={() => setShowForm(false)} className="btn-ghost p-1">✕</button>
            </div>
            <div className="card-body space-y-4">
              {[
                { key: 'nombre', label: 'Nombre *', placeholder: 'Ej: OSDE' },
                { key: 'codigo', label: 'Código', placeholder: 'Ej: OSDE' },
                { key: 'telefono', label: 'Teléfono', placeholder: '0810-555-0000' },
                { key: 'condiciones', label: 'Condiciones generales', placeholder: 'Notas sobre cobertura...' },
              ].map(({ key, label, placeholder }) => (
                <div key={key} className="input-group">
                  <label className="input-label">{label}</label>
                  <input className="input-field" placeholder={placeholder}
                    value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
                </div>
              ))}
            </div>
            <div className="card-header border-t border-b-0 justify-end gap-2">
              <button onClick={() => setShowForm(false)} className="btn-secondary">Cancelar</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary">
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
