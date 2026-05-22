import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { useAuthStore } from '../../store/authStore'
import type { HCO, OdontogramaEstado, Consulta, EstadoPieza, CaraPieza, Imagen } from '../../types'
import { ESTADO_PIEZA_LABELS } from '../../types'
import Odontogram from '../../components/odontogram/Odontogram'
import PatientBudgetsPanel from '../../components/PatientBudgetsPanel'
import toast from 'react-hot-toast'

const ESTADOS: EstadoPieza[] = ['sana', 'caries', 'obturada', 'obturada_caries', 'corona', 'ausente', 'implante', 'endodoncia', 'en_tratamiento', 'fractura']
const CARAS: CaraPieza[] = ['vestibular', 'lingual', 'mesial', 'distal', 'oclusal']
const CARA_LABELS: Record<CaraPieza, string> = { vestibular: 'Vestibular', lingual: 'Lingual/Palatina', mesial: 'Mesial', distal: 'Distal', oclusal: 'Oclusal/Incisal' }
const MATERIALES = ['Amalgama', 'Composite', 'Ionómero', 'Porcelana', 'Zirconia', 'Otro']
const TIPO_RADIO = [
  { value: 'periapical', label: 'Periapical' },
  { value: 'panoramica', label: 'Panorámica' },
  { value: 'bite_wing', label: 'Bite-Wing' },
  { value: 'oclusal', label: 'Oclusal' },
  { value: 'cefalometrica', label: 'Cefalométrica' },
  { value: 'otro', label: 'Otro' },
]

export default function HCOView() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [patient, setPatient] = useState<any>(null)
  const [hco, setHco] = useState<HCO | null>(null)
  const [toothStates, setToothStates] = useState<OdontogramaEstado[]>([])
  const [consultas, setConsultas] = useState<Consulta[]>([])
  const [images, setImages] = useState<Imagen[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'odontogram' | 'consultas' | 'imagenes' | 'antecedentes' | 'presupuestos'>('odontogram')
  const [selectedFDI, setSelectedFDI] = useState<number | null>(null)
  const [toothHistory, setToothHistory] = useState<OdontogramaEstado[]>([])

  // Tooth edit state
  const [editState, setEditState] = useState<EstadoPieza>('sana')
  const [editCaras, setEditCaras] = useState<CaraPieza[]>([])
  const [editMaterial, setEditMaterial] = useState('')
  const [editNotas, setEditNotas] = useState('')
  const [savingTooth, setSavingTooth] = useState(false)

  // New consulta state
  const [showConsultaForm, setShowConsultaForm] = useState(false)
  const [consultaForm, setConsultaForm] = useState({ motivo: '', diagnostico: '', procedimiento: '', piezas_intervenidas: '', anestesia_tipo: '', anestesia_dosis: '', materiales: '', observaciones: '', es_urgencia: false })
  const [savingConsulta, setSavingConsulta] = useState(false)

  useEffect(() => { loadAll() }, [id])

  const loadAll = async () => {
    setLoading(true)
    const [patRes, hcoRes] = await Promise.all([
      window.api.patients.getById(Number(id)),
      window.api.hco.createOrGet(Number(id)),
    ])
    if (patRes.success) setPatient(patRes.data)
    if (hcoRes.success) {
      setHco(hcoRes.data)
      loadHCOData(hcoRes.data.id)
    }
    setLoading(false)
  }

  const loadHCOData = async (hcoId: number) => {
    const [odontoRes, consultasRes, imagesRes] = await Promise.all([
      window.api.hco.getOdontogram(hcoId),
      window.api.hco.getConsultas(hcoId),
      window.api.hco.getImages(hcoId),
    ])
    if (odontoRes.success) setToothStates(odontoRes.data ?? [])
    if (consultasRes.success) setConsultas(consultasRes.data ?? [])
    if (imagesRes.success) setImages(imagesRes.data ?? [])
  }

  const handleToothClick = async (fdi: number) => {
    setSelectedFDI(fdi)
    // Load current state into editor
    const current = toothStates.find(s => s.numero_fdi === fdi && s.activo)
    setEditState((current?.estado as EstadoPieza) ?? 'sana')
    setEditCaras(current?.caras_afectadas ? JSON.parse(current.caras_afectadas) : [])
    setEditMaterial(current?.material ?? '')
    setEditNotas(current?.notas ?? '')
    // Load history
    if (hco) {
      const res = await window.api.hco.getToothHistory(hco.id, fdi)
      if (res.success) setToothHistory(res.data ?? [])
    }
  }

  const handleSaveToothState = async () => {
    if (!hco || !selectedFDI) return
    setSavingTooth(true)
    const res = await window.api.hco.updateToothState({
      hco_id: hco.id,
      numero_fdi: selectedFDI,
      estado: editState,
      caras_afectadas: editCaras.length ? JSON.stringify(editCaras) : null,
      material: editMaterial || null,
      notas: editNotas || null,
      odontologo_id: user?.id,
    })
    setSavingTooth(false)
    if (res.success) {
      toast.success(`Pieza ${selectedFDI} actualizada`)
      loadHCOData(hco.id)
    } else {
      toast.error(res.error || 'Error al guardar')
    }
  }

  const handleSaveConsulta = async () => {
    if (!hco || !consultaForm.motivo) { toast.error('El motivo es obligatorio'); return }
    setSavingConsulta(true)
    const res = await window.api.hco.createConsulta({
      hco_id: hco.id,
      odontologo_id: user?.id,
      fecha: format(new Date(), 'yyyy-MM-dd'),
      ...consultaForm,
      es_urgencia: consultaForm.es_urgencia ? 1 : 0,
    })
    setSavingConsulta(false)
    if (res.success) {
      toast.success('Consulta registrada')
      setShowConsultaForm(false)
      setConsultaForm({ motivo: '', diagnostico: '', procedimiento: '', piezas_intervenidas: '', anestesia_tipo: '', anestesia_dosis: '', materiales: '', observaciones: '', es_urgencia: false })
      loadHCOData(hco.id)
    } else {
      toast.error(res.error || 'Error')
    }
  }

  const handleAddImage = async () => {
    if (!hco) return
    const dialogRes = await window.api.hco.openImageDialog()
    if (dialogRes.canceled || !dialogRes.filePath) return
    const tipo = prompt('Tipo de radiografía (periapical, panoramica, bite_wing, oclusal, cefalometrica, otro):') || 'otro'
    const desc = prompt('Descripción (opcional):') || ''
    const res = await window.api.hco.addImage({
      hco_id: hco.id,
      sourceFilePath: dialogRes.filePath,
      tipo_radio: tipo,
      descripcion: desc,
    })
    if (res.success) {
      toast.success('Imagen adjuntada')
      loadHCOData(hco.id)
    } else {
      toast.error(res.error || 'Error al adjuntar')
    }
  }

  if (loading) return <div className="h-full flex items-center justify-center"><div className="animate-spin w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full" /></div>

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(`/pacientes/${id}`)} className="btn-ghost p-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div>
            <h1 className="text-xl font-bold text-dark-300">🦷 Historia Clínica — {patient?.apellido}, {patient?.nombre}</h1>
            <p className="text-sm text-gray-500">HCO #{hco?.id} · Apertura: {hco?.fecha_apertura ? format(parseISO(hco.fecha_apertura), "d MMM yyyy", { locale: es }) : '—'}</p>
          </div>
        </div>
        <button id="btn-new-consulta" onClick={() => setShowConsultaForm(true)} className="btn-primary">
          + Nueva consulta
        </button>
      </div>

      {/* Alerts */}
      {patient?.alergias && (
        <div className="alert-danger mx-6 mt-3 shrink-0">
          <span className="font-bold">⚠ ALERGIA:</span> {patient.alergias}
        </div>
      )}

      <div className="flex-1 overflow-hidden flex">
        {/* Tabs */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Tab bar */}
          <div className="flex gap-1 px-5 pt-3 border-b border-surface-200 bg-white shrink-0">
            {[
              { key: 'odontogram', label: '🗺 Odontograma' },
              { key: 'consultas', label: `📋 Consultas (${consultas.length})` },
              { key: 'imagenes', label: `🩻 Radiografías (${images.length})` },
              { key: 'antecedentes', label: '📂 Antecedentes' },
              { key: 'presupuestos', label: '💰 Presupuesto' },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors ${activeTab === tab.key ? 'border-brand-500 text-brand-600 bg-brand-50' : 'border-transparent text-gray-500 hover:text-dark-300'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-hidden flex">
            {activeTab === 'odontogram' && (
              <div className="flex-1 overflow-hidden flex gap-4 p-4">
                {/* Odontogram */}
                <div className="flex-1 overflow-y-auto">
                  {hco && (
                    <Odontogram
                      type={hco.tipo_odontograma}
                      states={toothStates}
                      onToothClick={handleToothClick}
                      selectedFDI={selectedFDI ?? undefined}
                    />
                  )}
                </div>

                {/* Tooth editor panel */}
                {selectedFDI && (
                  <div className="w-72 shrink-0 overflow-y-auto space-y-4 animate-slide-in">
                    <div className="card">
                      <div className="card-header">
                        <h3 className="font-semibold text-dark-300">Pieza FDI {selectedFDI}</h3>
                        <button onClick={() => setSelectedFDI(null)} className="text-gray-400 hover:text-gray-600">✕</button>
                      </div>
                      <div className="card-body space-y-3">
                        {/* Estado */}
                        <div className="input-group">
                          <label className="input-label">Estado clínico</label>
                          <select className="input-field" value={editState} onChange={e => setEditState(e.target.value as EstadoPieza)}>
                            {ESTADOS.map(e => <option key={e} value={e}>{ESTADO_PIEZA_LABELS[e]}</option>)}
                          </select>
                        </div>
                        {/* Caras */}
                        {(editState === 'caries' || editState === 'obturada' || editState === 'obturada_caries') && (
                          <div className="input-group">
                            <label className="input-label">Caras afectadas</label>
                            <div className="flex flex-wrap gap-2">
                              {CARAS.map(c => (
                                <label key={c} className="flex items-center gap-1 cursor-pointer">
                                  <input type="checkbox" checked={editCaras.includes(c)}
                                    onChange={e => setEditCaras(prev => e.target.checked ? [...prev, c] : prev.filter(x => x !== c))} />
                                  <span className="text-xs">{CARA_LABELS[c]}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        )}
                        {/* Material */}
                        {(editState === 'obturada' || editState === 'obturada_caries') && (
                          <div className="input-group">
                            <label className="input-label">Material</label>
                            <select className="input-field" value={editMaterial} onChange={e => setEditMaterial(e.target.value)}>
                              <option value="">Sin especificar</option>
                              {MATERIALES.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                          </div>
                        )}
                        {/* Notas */}
                        <div className="input-group">
                          <label className="input-label">Notas libres</label>
                          <textarea className="input-field resize-none text-xs" rows={3} value={editNotas} onChange={e => setEditNotas(e.target.value)} placeholder="Ej: Implante marca X, 2022..." />
                        </div>
                        <button id={`btn-save-tooth-${selectedFDI}`} onClick={handleSaveToothState} disabled={savingTooth} className="btn-primary w-full justify-center">
                          {savingTooth ? 'Guardando...' : 'Guardar estado'}
                        </button>
                      </div>
                    </div>

                    {/* History */}
                    {toothHistory.length > 0 && (
                      <div className="card">
                        <div className="card-header">
                          <h4 className="font-semibold text-sm text-dark-300">Historial pieza {selectedFDI}</h4>
                        </div>
                        <div className="divide-y divide-surface-100">
                          {toothHistory.map(h => (
                            <div key={h.id} className="px-4 py-2 text-xs">
                              <p className="font-medium text-dark-300">{ESTADO_PIEZA_LABELS[h.estado as EstadoPieza]}</p>
                              <p className="text-gray-400">{format(parseISO(h.fecha), "d MMM yyyy", { locale: es })} · {h.odontologo_nombre} {h.odontologo_apellido}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'consultas' && (
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {consultas.length === 0 ? (
                  <div className="text-center text-gray-400 py-12">
                    <p className="text-5xl mb-2">📋</p>
                    <p className="font-medium">Sin consultas registradas</p>
                    <button onClick={() => setShowConsultaForm(true)} className="btn-primary mx-auto mt-4">+ Nueva consulta</button>
                  </div>
                ) : consultas.map((c, i) => (
                  <div key={c.id} className="card animate-fade-in" style={{ animationDelay: `${i * 30}ms` }}>
                    <div className="px-4 py-3 border-b border-surface-100 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="bg-brand-100 text-brand-700 rounded-lg px-2 py-1 text-xs font-bold">
                          {format(parseISO(c.fecha), "d MMM yyyy", { locale: es })}
                        </div>
                        <div>
                          <p className="font-semibold text-dark-300 text-sm">{c.motivo}</p>
                          <p className="text-xs text-gray-400">Dr/a. {c.odontologo_nombre} {c.odontologo_apellido}</p>
                        </div>
                      </div>
                      {c.es_urgencia === 1 && <span className="badge bg-red-100 text-red-600">URGENCIA</span>}
                    </div>
                    <div className="px-4 py-3 space-y-1 text-sm">
                      {c.diagnostico && <p><span className="font-medium text-gray-500">Diagnóstico:</span> {c.diagnostico}</p>}
                      {c.procedimiento && <p><span className="font-medium text-gray-500">Procedimiento:</span> {c.procedimiento}</p>}
                      {c.anestesia_tipo && <p><span className="font-medium text-gray-500">Anestesia:</span> {c.anestesia_tipo} {c.anestesia_dosis}</p>}
                      {c.materiales && <p><span className="font-medium text-gray-500">Materiales:</span> {c.materiales}</p>}
                      {c.observaciones && <p className="text-gray-600 italic">{c.observaciones}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'imagenes' && (
              <div className="flex-1 overflow-y-auto p-4">
                <div className="flex justify-between mb-4">
                  <h3 className="font-semibold text-dark-300">Radiografías e imágenes</h3>
                  <button id="btn-add-image" onClick={handleAddImage} className="btn-primary text-sm">+ Adjuntar imagen</button>
                </div>
                {images.length === 0 ? (
                  <div className="text-center text-gray-400 py-12">
                    <p className="text-5xl mb-2">🩻</p>
                    <p className="font-medium">Sin imágenes adjuntas</p>
                    <button onClick={handleAddImage} className="btn-primary mx-auto mt-4">+ Adjuntar primera imagen</button>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-4">
                    {images.map(img => (
                      <div key={img.id} className="card overflow-hidden group">
                        <div className="aspect-square bg-surface-100 flex items-center justify-center relative overflow-hidden">
                          {img.fullPath && (
                            <img src={`file://${img.fullPath}`} alt={img.descripcion || img.nombre_archivo}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                              onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                          )}
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                            <button
                              onClick={() => window.api.shell.openPath(img.fullPath!)}
                              className="btn-primary opacity-0 group-hover:opacity-100 transition-opacity text-xs py-1"
                            >Ver</button>
                          </div>
                        </div>
                        <div className="p-2">
                          <p className="text-xs font-medium text-dark-300 truncate">{img.descripcion || img.nombre_archivo}</p>
                          <p className="text-xs text-gray-400">{TIPO_RADIO.find(t => t.value === img.tipo_radio)?.label} · {format(parseISO(img.fecha), "d MMM yyyy", { locale: es })}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'antecedentes' && hco && (
              <div className="flex-1 overflow-y-auto p-4">
                <div className="card max-w-2xl">
                  <div className="card-header">
                    <h3 className="font-semibold text-dark-300">Antecedentes médicos y odontológicos</h3>
                  </div>
                  <div className="card-body space-y-3 text-sm">
                    {[
                      { label: 'Enfermedades sistémicas', value: hco.anteced_enfermedades },
                      { label: 'Medicación habitual', value: hco.anteced_medicacion },
                      { label: 'Alergias', value: hco.anteced_alergias },
                      { label: 'Última visita al dentista', value: hco.anteced_ultima_visita },
                      { label: 'Tratamientos previos relevantes', value: hco.anteced_tratam_previos },
                      { label: 'Hábitos', value: hco.anteced_habitos },
                    ].map(field => (
                      <div key={field.label} className="flex gap-3">
                        <span className="font-medium text-gray-500 w-48 shrink-0">{field.label}:</span>
                        <span className="text-dark-300">{field.value || <span className="text-gray-300">No registrado</span>}</span>
                      </div>
                    ))}
                    <div className="grid grid-cols-3 gap-3 pt-2 border-t border-surface-100">
                      {[
                        { label: 'Embarazo', value: hco.anteced_embarazo },
                        { label: 'Anticoagulantes', value: hco.anteced_anticoagulantes },
                        { label: 'Bifosfonatos', value: hco.anteced_bifosfonatos },
                        { label: 'Fobia dental', value: hco.anteced_fobia },
                      ].map(f => (
                        <div key={f.label} className={`rounded-lg px-3 py-2 text-center ${f.value ? 'bg-red-50 text-red-600' : 'bg-surface-50 text-gray-400'}`}>
                          <p className="font-medium">{f.label}</p>
                          <p className="font-bold">{f.value ? 'SÍ' : 'No'}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'presupuestos' && patient && (
              <PatientBudgetsPanel patient={patient} />
            )}
          </div>
        </div>
      </div>

      {/* Consulta form modal */}
      {showConsultaForm && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowConsultaForm(false)}>
          <div className="modal-box max-w-2xl animate-scale-in">
            <div className="card-header">
              <h2 className="font-bold text-dark-300">Nueva consulta</h2>
              <button onClick={() => setShowConsultaForm(false)} className="btn-ghost p-1">✕</button>
            </div>
            <div className="card-body space-y-4">
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={consultaForm.es_urgencia}
                    onChange={e => setConsultaForm(f => ({ ...f, es_urgencia: e.target.checked }))} />
                  <span className="text-sm font-medium text-red-500">🚨 Urgencia</span>
                </label>
              </div>
              {[
                { key: 'motivo', label: 'Motivo de consulta *', placeholder: 'Ej: Dolor en molar inferior' },
                { key: 'diagnostico', label: 'Diagnóstico', placeholder: '' },
                { key: 'procedimiento', label: 'Procedimiento realizado', placeholder: '' },
                { key: 'piezas_intervenidas', label: 'Piezas intervenidas (FDI)', placeholder: 'Ej: 16, 36' },
                { key: 'anestesia_tipo', label: 'Anestesia tipo', placeholder: 'Ej: Lidocaína 2%' },
                { key: 'anestesia_dosis', label: 'Anestesia dosis', placeholder: 'Ej: 1.8 ml' },
                { key: 'materiales', label: 'Materiales utilizados', placeholder: '' },
                { key: 'observaciones', label: 'Observaciones', placeholder: '' },
              ].map(({ key, label, placeholder }) => (
                <div key={key} className="input-group">
                  <label className="input-label">{label}</label>
                  <input className="input-field" placeholder={placeholder}
                    value={(consultaForm as any)[key]}
                    onChange={e => setConsultaForm(f => ({ ...f, [key]: e.target.value }))} />
                </div>
              ))}
            </div>
            <div className="card-header border-t border-b-0 justify-end gap-2">
              <button onClick={() => setShowConsultaForm(false)} className="btn-secondary">Cancelar</button>
              <button id="btn-save-consulta" onClick={handleSaveConsulta} disabled={savingConsulta} className="btn-primary">
                {savingConsulta ? 'Guardando...' : 'Registrar consulta'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
