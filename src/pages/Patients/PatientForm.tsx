import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

interface PatientFormProps {
  patient?: any
  onSave: (id: number) => void
  onClose: () => void
}

export default function PatientForm({ patient, onSave, onClose }: PatientFormProps) {
  const isEdit = !!patient?.id
  const [odontologos, setOdontologos] = useState<any[]>([])
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    nombre: patient?.nombre ?? '',
    apellido: patient?.apellido ?? '',
    dni: patient?.dni ?? '',
    fecha_nac: patient?.fecha_nac ?? '',
    sexo: patient?.sexo ?? 'M',
    telefono: patient?.telefono ?? '',
    email: patient?.email ?? '',
    domicilio: patient?.domicilio ?? '',
    ocupacion: patient?.ocupacion ?? '',
    contacto_emergencia_nombre: patient?.contacto_emergencia_nombre ?? '',
    contacto_emergencia_tel: patient?.contacto_emergencia_tel ?? '',
    odontologo_id: patient?.odontologo_id ?? '',
    alergias: patient?.alergias ?? '',
    medicacion: patient?.medicacion ?? '',
    condiciones_sistemicas: patient?.condiciones_sistemicas ?? '',
    notas_alerta: patient?.notas_alerta ?? '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    window.api.auth.getUsers().then(res => {
      if (res.success) setOdontologos(res.data?.filter(u => u.rol === 'odontologo') ?? [])
    })
  }, [])

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.nombre.trim()) e.nombre = 'Requerido'
    if (!form.apellido.trim()) e.apellido = 'Requerido'
    if (!form.dni.trim()) e.dni = 'Requerido'
    if (!form.fecha_nac) e.fecha_nac = 'Requerido'
    if (!form.telefono.trim()) e.telefono = 'Requerido'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = async () => {
    if (!validate()) return
    setSaving(true)
    const payload = { ...form, odontologo_id: form.odontologo_id || null }
    const res = isEdit
      ? await window.api.patients.update({ ...payload, id: patient.id })
      : await window.api.patients.create(payload)
    setSaving(false)
    if (res.success) {
      toast.success(isEdit ? 'Paciente actualizado' : 'Paciente registrado')
      onSave(isEdit ? patient.id : res.id!)
    } else {
      toast.error(res.error || 'Error al guardar')
    }
  }

  const f = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
  }

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box max-w-2xl animate-scale-in">
        <div className="card-header">
          <h2 className="font-bold text-dark-300">{isEdit ? 'Editar paciente' : 'Nuevo paciente'}</h2>
          <button onClick={onClose} className="btn-ghost p-1">✕</button>
        </div>

        <div className="card-body space-y-5">
          {/* Personal data */}
          <div>
            <p className="text-xs font-bold text-brand-600 uppercase tracking-widest mb-3">Datos personales</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="input-group">
                <label className="input-label">Nombre *</label>
                <input className={`input-field ${errors.nombre ? 'border-red-400' : ''}`} value={form.nombre} onChange={f('nombre')} />
                {errors.nombre && <p className="input-error">{errors.nombre}</p>}
              </div>
              <div className="input-group">
                <label className="input-label">Apellido *</label>
                <input className={`input-field ${errors.apellido ? 'border-red-400' : ''}`} value={form.apellido} onChange={f('apellido')} />
                {errors.apellido && <p className="input-error">{errors.apellido}</p>}
              </div>
              <div className="input-group">
                <label className="input-label">DNI *</label>
                <input className={`input-field font-mono ${errors.dni ? 'border-red-400' : ''}`} value={form.dni} onChange={f('dni')} placeholder="Ej: 30123456" />
                {errors.dni && <p className="input-error">{errors.dni}</p>}
              </div>
              <div className="input-group">
                <label className="input-label">Fecha de nacimiento *</label>
                <input type="date" className={`input-field ${errors.fecha_nac ? 'border-red-400' : ''}`} value={form.fecha_nac} onChange={f('fecha_nac')} />
                {errors.fecha_nac && <p className="input-error">{errors.fecha_nac}</p>}
              </div>
              <div className="input-group">
                <label className="input-label">Sexo *</label>
                <select className="input-field" value={form.sexo} onChange={f('sexo')}>
                  <option value="M">Masculino</option>
                  <option value="F">Femenino</option>
                  <option value="X">Otro</option>
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Teléfono *</label>
                <input className={`input-field ${errors.telefono ? 'border-red-400' : ''}`} value={form.telefono} onChange={f('telefono')} placeholder="+54 9 11 1234-5678" />
                {errors.telefono && <p className="input-error">{errors.telefono}</p>}
              </div>
              <div className="input-group">
                <label className="input-label">Email</label>
                <input type="email" className="input-field" value={form.email} onChange={f('email')} />
              </div>
              <div className="input-group">
                <label className="input-label">Ocupación</label>
                <input className="input-field" value={form.ocupacion} onChange={f('ocupacion')} />
              </div>
              <div className="input-group col-span-2">
                <label className="input-label">Domicilio</label>
                <input className="input-field" value={form.domicilio} onChange={f('domicilio')} />
              </div>
            </div>
          </div>

          {/* Emergency contact */}
          <div>
            <p className="text-xs font-bold text-brand-600 uppercase tracking-widest mb-3">Contacto de emergencia</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="input-group">
                <label className="input-label">Nombre</label>
                <input className="input-field" value={form.contacto_emergencia_nombre} onChange={f('contacto_emergencia_nombre')} />
              </div>
              <div className="input-group">
                <label className="input-label">Teléfono</label>
                <input className="input-field" value={form.contacto_emergencia_tel} onChange={f('contacto_emergencia_tel')} />
              </div>
            </div>
          </div>

          {/* Medical alerts */}
          <div>
            <p className="text-xs font-bold text-red-500 uppercase tracking-widest mb-3">⚠ Alertas médicas</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="input-group">
                <label className="input-label">Alergias</label>
                <input className="input-field border-red-200 focus:border-red-400" value={form.alergias} onChange={f('alergias')} placeholder="Ej: Penicilina, Ibuprofeno" />
              </div>
              <div className="input-group">
                <label className="input-label">Medicación habitual</label>
                <input className="input-field" value={form.medicacion} onChange={f('medicacion')} />
              </div>
              <div className="input-group">
                <label className="input-label">Condiciones sistémicas</label>
                <input className="input-field" value={form.condiciones_sistemicas} onChange={f('condiciones_sistemicas')} placeholder="Ej: Diabetes, Hipertensión" />
              </div>
              <div className="input-group">
                <label className="input-label">Notas de alerta</label>
                <input className="input-field" value={form.notas_alerta} onChange={f('notas_alerta')} />
              </div>
            </div>
          </div>

          {/* Assign dentist */}
          <div>
            <p className="text-xs font-bold text-brand-600 uppercase tracking-widest mb-3">Asignación</p>
            <div className="input-group max-w-xs">
              <label className="input-label">Odontólogo responsable</label>
              <select className="input-field" value={form.odontologo_id} onChange={f('odontologo_id')}>
                <option value="">Sin asignar</option>
                {odontologos.map(o => <option key={o.id} value={o.id}>Dr/a. {o.nombre} {o.apellido}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="card-header border-t border-b-0 justify-end gap-2">
          <button onClick={onClose} className="btn-secondary">Cancelar</button>
          <button id="btn-save-patient" onClick={handleSave} disabled={saving} className="btn-primary">
            {saving ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Registrar paciente'}
          </button>
        </div>
      </div>
    </div>
  )
}
