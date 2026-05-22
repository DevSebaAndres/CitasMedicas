import { useEffect, useState, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { differenceInYears, parseISO } from 'date-fns'
import type { Paciente } from '../../types'
import toast from 'react-hot-toast'
import PatientForm from './PatientForm'

export default function PatientList() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [patients, setPatients] = useState<Paciente[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(searchParams.get('new') === '1')

  const loadPatients = useCallback(async (q = '') => {
    setLoading(true)
    const res = await window.api.patients.getAll(q || undefined)
    if (res.success) setPatients(res.data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => {
    loadPatients()
  }, [])

  useEffect(() => {
    const t = setTimeout(() => loadPatients(search), 250)
    return () => clearTimeout(t)
  }, [search])

  const calcAge = (fechaNac: string) => {
    try { return differenceInYears(new Date(), parseISO(fechaNac)) }
    catch { return '-' }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="text-xl font-bold text-dark-300">Pacientes</h1>
          <p className="text-sm text-gray-500">{patients.length} resultado{patients.length !== 1 ? 's' : ''}</p>
        </div>
        <button id="btn-new-patient" onClick={() => setShowForm(true)} className="btn-primary">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Nuevo paciente
        </button>
      </div>

      <div className="page-content">
        {/* Search bar */}
        <div className="relative mb-5">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            id="patient-search"
            type="text"
            className="input-field pl-10 py-3"
            placeholder="Buscar por nombre, apellido o DNI..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            autoFocus
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">✕</button>
          )}
        </div>

        {/* Patient list */}
        <div className="card overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-400">
              <div className="animate-spin w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full mx-auto mb-2" />
              Buscando...
            </div>
          ) : patients.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              <p className="text-5xl mb-3">👥</p>
              <p className="font-semibold text-lg">{search ? 'Sin resultados' : 'No hay pacientes registrados'}</p>
              <p className="text-sm mt-1">{search ? 'Probá con otro término de búsqueda' : 'Empezá registrando el primer paciente'}</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-surface-50 border-b border-surface-200">
                <tr>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Paciente</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Edad / Sexo</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">DNI</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">Teléfono</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Odontólogo</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100">
                {patients.map((p, i) => (
                  <tr
                    key={p.id}
                    className="hover:bg-surface-50 cursor-pointer transition-colors animate-fade-in"
                    style={{ animationDelay: `${i * 20}ms` }}
                    onClick={() => navigate(`/pacientes/${p.id}`)}
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center shrink-0">
                          <span className="text-sm font-bold text-brand-600">{p.nombre[0]}{p.apellido[0]}</span>
                        </div>
                        <div>
                          <p className="font-semibold text-dark-300">{p.apellido}, {p.nombre}</p>
                          {p.alergias && (
                            <span className="badge bg-red-100 text-red-600 text-xs">
                              ⚠ {p.alergias}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-sm text-gray-600 hidden md:table-cell">
                      {calcAge(p.fecha_nac)} años · {p.sexo === 'M' ? 'Masc.' : p.sexo === 'F' ? 'Fem.' : 'Otro'}
                    </td>
                    <td className="px-5 py-3 text-sm text-gray-600 hidden lg:table-cell font-mono">{p.dni}</td>
                    <td className="px-5 py-3 text-sm text-gray-600 hidden lg:table-cell">{p.telefono}</td>
                    <td className="px-5 py-3 text-sm text-gray-500">
                      {p.odontologo_nombre ? `${p.odontologo_nombre} ${p.odontologo_apellido}` : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <span className="btn-ghost text-xs py-1 text-brand-500">Ver ficha →</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* New patient modal */}
      {showForm && (
        <PatientForm
          onSave={(id) => { setShowForm(false); navigate(`/pacientes/${id}`) }}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  )
}
