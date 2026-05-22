import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { differenceInYears, parseISO, format } from 'date-fns'
import { es } from 'date-fns/locale'
import { useAuthStore } from '../../store/authStore'
import type { Paciente } from '../../types'
import toast from 'react-hot-toast'
import PatientForm from './PatientForm'

export default function PatientProfile() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [patient, setPatient] = useState<Paciente | null>(null)
  const [loading, setLoading] = useState(true)
  const [showEdit, setShowEdit] = useState(false)
  const [activeTab, setActiveTab] = useState<'info' | 'turnos' | 'presupuestos'>('info')

  useEffect(() => {
    if (id) loadPatient()
  }, [id])

  const loadPatient = async () => {
    setLoading(true)
    const res = await window.api.patients.getById(Number(id))
    if (res.success) setPatient(res.data)
    setLoading(false)
  }

  const handleDeactivate = async () => {
    if (!patient) return
    if (!confirm(`¿Dar de baja a ${patient.nombre} ${patient.apellido}? La historia clínica se conservará.`)) return
    const res = await window.api.patients.deactivate(patient.id)
    if (res.success) {
      toast.success('Paciente dado de baja')
      navigate('/pacientes')
    } else {
      toast.error(res.error || 'Error')
    }
  }

  if (loading) return (
    <div className="h-full flex items-center justify-center text-gray-400">
      <div className="animate-spin w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full" />
    </div>
  )

  if (!patient) return (
    <div className="h-full flex items-center justify-center text-gray-400">
      <div className="text-center">
        <p className="text-5xl mb-2">😕</p>
        <p>Paciente no encontrado</p>
        <button onClick={() => navigate('/pacientes')} className="btn-primary mt-4">Volver</button>
      </div>
    </div>
  )

  const age = differenceInYears(new Date(), parseISO(patient.fecha_nac))
  const canViewHCO = user?.rol === 'odontologo' || user?.rol === 'administrador'

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/pacientes')} className="btn-ghost p-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div>
            <h1 className="text-xl font-bold text-dark-300">{patient.apellido}, {patient.nombre}</h1>
            <p className="text-sm text-gray-500">DNI {patient.dni} · {age} años</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {canViewHCO && (
            <button id="btn-open-hco" onClick={() => navigate(`/pacientes/${patient.id}/hco`)} className="btn-primary">
              🦷 Historia Clínica
            </button>
          )}
          <button onClick={() => setShowEdit(true)} className="btn-secondary">
            ✏️ Editar
          </button>
          <button onClick={handleDeactivate} className="btn-danger">
            Dar de baja
          </button>
        </div>
      </div>

      <div className="page-content">
        <div className="grid grid-cols-3 gap-5">
          {/* Left: Patient card */}
          <div className="col-span-1 space-y-4">
            {/* Profile card */}
            <div className="card p-5">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-brand-100 flex items-center justify-center shrink-0">
                  <span className="text-2xl font-bold text-brand-600">{patient.nombre[0]}{patient.apellido[0]}</span>
                </div>
                <div>
                  <h2 className="text-lg font-bold text-dark-300">{patient.nombre} {patient.apellido}</h2>
                  <p className="text-sm text-gray-500">
                    {format(parseISO(patient.fecha_nac), "d MMM yyyy", { locale: es })} ({age} años)
                  </p>
                  <p className="text-sm text-gray-500">{patient.sexo === 'M' ? 'Masculino' : patient.sexo === 'F' ? 'Femenino' : 'Otro'}</p>
                </div>
              </div>

              {/* Alerts */}
              {patient.alergias && (
                <div className="alert-danger mb-3 text-sm">
                  <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                  <span><strong>Alergia:</strong> {patient.alergias}</span>
                </div>
              )}
              {patient.condiciones_sistemicas && (
                <div className="alert-warning mb-3 text-sm">
                  <span>⚕️ {patient.condiciones_sistemicas}</span>
                </div>
              )}
              {patient.medicacion && (
                <div className="alert-info mb-3 text-sm">
                  <span>💊 {patient.medicacion}</span>
                </div>
              )}

              {/* Contact */}
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                  {patient.telefono}
                </div>
                {patient.email && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    {patient.email}
                  </div>
                )}
                {patient.domicilio && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /></svg>
                    {patient.domicilio}
                  </div>
                )}
              </div>
            </div>

            {/* Next appt + balance */}
            <div className="card p-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-400 uppercase font-semibold mb-1">Próx. cita</p>
                <p className="font-bold text-dark-300">
                  {patient.proximo_turno
                    ? format(parseISO(patient.proximo_turno.fecha), "d MMM", { locale: es })
                    : <span className="text-gray-400 font-normal text-sm">Sin turno</span>}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase font-semibold mb-1">Saldo</p>
                <p className={`font-bold text-lg ${(patient.saldo_pendiente ?? 0) > 0 ? 'text-red-500' : 'text-green-500'}`}>
                  $ {((patient.saldo_pendiente ?? 0)).toLocaleString('es-AR')}
                </p>
              </div>
            </div>

            {/* Dentist */}
            {patient.odontologo_nombre && (
              <div className="card p-4">
                <p className="text-xs text-gray-400 uppercase font-semibold mb-2">Odontólogo asignado</p>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center">
                    <span className="text-xs font-bold text-brand-600">{patient.odontologo_nombre[0]}</span>
                  </div>
                  <p className="text-sm font-medium text-dark-300">Dr/a. {patient.odontologo_nombre} {patient.odontologo_apellido}</p>
                </div>
              </div>
            )}

            {/* Insurance */}
            {patient.obras_sociales && patient.obras_sociales.length > 0 && (
              <div className="card p-4">
                <p className="text-xs text-gray-400 uppercase font-semibold mb-2">Obra Social</p>
                {patient.obras_sociales.map(os => (
                  <div key={os.id} className="flex items-center justify-between py-1">
                    <span className="text-sm font-medium text-dark-300">{os.os_nombre}</span>
                    <span className="text-xs text-gray-400">Afil. {os.numero_afiliado}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right: info/history */}
          <div className="col-span-2">
            {canViewHCO ? (
              <div className="card">
                <div className="card-header">
                  <h3 className="font-semibold text-dark-300">Historia Clínica</h3>
                </div>
                <div className="p-8 text-center text-gray-400">
                  <p className="text-4xl mb-3">🦷</p>
                  <p className="font-medium">Acceder a la historia clínica completa</p>
                  <p className="text-sm mt-1 mb-4">Odontograma, consultas, radiografías y planes de tratamiento</p>
                  <button
                    onClick={() => navigate(`/pacientes/${patient.id}/hco`)}
                    className="btn-primary mx-auto"
                  >
                    Abrir Historia Clínica →
                  </button>
                </div>
              </div>
            ) : (
              <div className="card p-8 text-center text-gray-400">
                <p className="text-4xl mb-2">🔒</p>
                <p className="font-medium">Sin acceso a Historia Clínica</p>
                <p className="text-sm mt-1">Solo disponible para Odontólogos</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {showEdit && (
        <PatientForm patient={patient} onSave={() => { setShowEdit(false); loadPatient() }} onClose={() => setShowEdit(false)} />
      )}
    </div>
  )
}
