import { useEffect, useState } from 'react'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'

export default function BudgetList() {
  const { user } = useAuthStore()
  const [patients, setPatients] = useState<any[]>([])
  const [selectedPatient, setSelectedPatient] = useState<any>(null)
  const [budgets, setBudgets] = useState<any[]>([])
  const [payments, setPayments] = useState<Record<number, any[]>>({})
  const [searchPatient, setSearchPatient] = useState('')
  const [filteredPatients, setFilteredPatients] = useState<any[]>([])
  const [showPaymentModal, setShowPaymentModal] = useState<number | null>(null)
  const [paymentForm, setPaymentForm] = useState({ monto: '', medio: 'efectivo', comprobante: '' })
  const [loading, setLoading] = useState(false)
  const [showCashReport, setShowCashReport] = useState(false)
  const [cashParams, setCashParams] = useState({ desde: format(new Date(), 'yyyy-MM-01'), hasta: format(new Date(), 'yyyy-MM-dd') })
  const [cashReport, setCashReport] = useState<any>(null)

  const searchPatients = async (q: string) => {
    if (!q.trim()) { setFilteredPatients([]); return }
    const res = await window.api.patients.getAll(q)
    if (res.success) setFilteredPatients(res.data?.slice(0, 8) ?? [])
  }

  useEffect(() => {
    const t = setTimeout(() => searchPatients(searchPatient), 250)
    return () => clearTimeout(t)
  }, [searchPatient])

  const selectPatient = async (p: any) => {
    setSelectedPatient(p)
    setSearchPatient(`${p.apellido}, ${p.nombre}`)
    setFilteredPatients([])
    setLoading(true)
    const res = await window.api.budgets.getByPatient(p.id)
    if (res.success) setBudgets(res.data ?? [])
    setLoading(false)
  }

  const handleAddPayment = async (budgetId: number) => {
    if (!paymentForm.monto || Number(paymentForm.monto) <= 0) { toast.error('Ingresá un monto válido'); return }
    const res = await window.api.budgets.addPayment({
      presupuesto_id: budgetId,
      paciente_id: selectedPatient.id,
      monto: Number(paymentForm.monto),
      medio: paymentForm.medio,
      comprobante: paymentForm.comprobante || null,
      registrado_por: user?.id,
    })
    if (res.success) {
      toast.success('Pago registrado')
      setShowPaymentModal(null)
      setPaymentForm({ monto: '', medio: 'efectivo', comprobante: '' })
      selectPatient(selectedPatient)
    } else {
      toast.error(res.error || 'Error')
    }
  }

  const handleUpdateStatus = async (budgetId: number, estado: string) => {
    const res = await window.api.budgets.update({ id: budgetId, estado })
    if (res.success) {
      toast.success('Estado actualizado')
      selectPatient(selectedPatient)
    }
  }

  const loadCashReport = async () => {
    const res = await window.api.budgets.getCashReport(cashParams)
    if (res.success) setCashReport(res.data)
  }

  const estadoColors: Record<string, string> = {
    emitido: 'bg-blue-100 text-blue-700',
    aceptado: 'bg-green-100 text-green-700',
    rechazado: 'bg-red-100 text-red-700',
    vencido: 'bg-gray-100 text-gray-600',
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="text-xl font-bold text-dark-300">Presupuestos y Pagos</h1>
        <button onClick={() => { setShowCashReport(true); loadCashReport() }} className="btn-secondary">
          📊 Reporte de caja
        </button>
      </div>

      <div className="page-content space-y-4">
        {/* Patient search */}
        <div className="card p-4 overflow-visible">
          <p className="text-sm font-semibold text-gray-500 mb-2">Buscar paciente</p>
          <div className="relative max-w-md">
            <input
              className="input-field"
              placeholder="Apellido, nombre o DNI..."
              value={searchPatient}
              onChange={e => { setSearchPatient(e.target.value); setSelectedPatient(null) }}
            />
            {filteredPatients.length > 0 && !selectedPatient && (
              <div className="absolute top-full left-0 right-0 bg-white border border-surface-200 rounded-lg shadow-lg z-10 mt-1 max-h-48 overflow-y-auto">
                {filteredPatients.map(p => (
                  <button key={p.id} className="w-full text-left px-3 py-2 hover:bg-brand-50 text-sm"
                    onClick={() => selectPatient(p)}>
                    <span className="font-medium">{p.apellido}, {p.nombre}</span>
                    <span className="text-gray-400 ml-2 text-xs">DNI: {p.dni}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Budgets */}
        {selectedPatient && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-dark-300">
                Presupuestos de {selectedPatient.apellido}, {selectedPatient.nombre}
              </h2>
              <div className="flex items-center gap-2">
                {selectedPatient.saldo_pendiente > 0 && (
                  <span className="badge bg-red-100 text-red-600">
                    Saldo: $ {selectedPatient.saldo_pendiente?.toLocaleString('es-AR')}
                  </span>
                )}
              </div>
            </div>

            {loading ? (
              <div className="text-center py-8 text-gray-400">Cargando...</div>
            ) : budgets.length === 0 ? (
              <div className="card p-8 text-center text-gray-400">
                <p className="text-4xl mb-2">📄</p>
                <p>Sin presupuestos para este paciente</p>
              </div>
            ) : (
              budgets.map(budget => (
                <div key={budget.id} className="card animate-fade-in">
                  <div className="card-header">
                    <div className="flex items-center gap-3">
                      <span className={`badge ${estadoColors[budget.estado]}`}>
                        {budget.estado.charAt(0).toUpperCase() + budget.estado.slice(1)}
                      </span>
                      <span className="text-sm text-gray-500">
                        Emitido: {format(parseISO(budget.fecha), "d MMM yyyy", { locale: es })} · 
                        Dr/a. {budget.odontologo_nombre} {budget.odontologo_apellido}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      {budget.estado === 'emitido' && (
                        <button onClick={() => handleUpdateStatus(budget.id, 'aceptado')} className="btn-primary text-xs py-1 px-2">
                          Marcar aceptado
                        </button>
                      )}
                      <button onClick={() => setShowPaymentModal(budget.id)} className="btn-secondary text-xs py-1 px-2">
                        + Registrar pago
                      </button>
                    </div>
                  </div>

                  <div className="px-5 py-3">
                    {/* Lines */}
                    <table className="w-full text-sm mb-3">
                      <thead>
                        <tr className="text-left text-xs text-gray-400 border-b">
                          <th className="pb-1 font-medium">Descripción</th>
                          <th className="pb-1 font-medium text-right">Pieza</th>
                          <th className="pb-1 font-medium text-right">Cant.</th>
                          <th className="pb-1 font-medium text-right">P. Unit.</th>
                          <th className="pb-1 font-medium text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {budget.lineas?.map((l: any) => (
                          <tr key={l.id} className="border-b border-surface-50">
                            <td className="py-1.5">{l.descripcion}</td>
                            <td className="py-1.5 text-right text-gray-400">{l.pieza_fdi || '—'}</td>
                            <td className="py-1.5 text-right">{l.cantidad}</td>
                            <td className="py-1.5 text-right">$ {l.costo_unitario.toLocaleString('es-AR')}</td>
                            <td className="py-1.5 text-right font-medium">$ {l.subtotal.toLocaleString('es-AR')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {/* Totals */}
                    <div className="flex justify-end gap-8 text-sm">
                      <div className="text-right space-y-0.5">
                        <p>Total: <strong>$ {budget.total.toLocaleString('es-AR')}</strong></p>
                        <p className="text-green-600">Pagado: $ {budget.total_pagado?.toLocaleString('es-AR') ?? 0}</p>
                        <p className={budget.saldo_pendiente > 0 ? 'text-red-600 font-bold' : 'text-green-600'}>
                          Saldo: $ {budget.saldo_pendiente?.toLocaleString('es-AR') ?? 0}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Payment modal */}
      {showPaymentModal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowPaymentModal(null)}>
          <div className="modal-box max-w-md animate-scale-in">
            <div className="card-header">
              <h2 className="font-bold text-dark-300">Registrar pago</h2>
              <button onClick={() => setShowPaymentModal(null)} className="btn-ghost p-1">✕</button>
            </div>
            <div className="card-body space-y-4">
              <div className="input-group">
                <label className="input-label">Monto *</label>
                <input type="number" className="input-field" placeholder="0" value={paymentForm.monto}
                  onChange={e => setPaymentForm(f => ({ ...f, monto: e.target.value }))} />
              </div>
              <div className="input-group">
                <label className="input-label">Medio de pago</label>
                <select className="input-field" value={paymentForm.medio} onChange={e => setPaymentForm(f => ({ ...f, medio: e.target.value }))}>
                  <option value="efectivo">💵 Efectivo</option>
                  <option value="transferencia">🏦 Transferencia bancaria</option>
                  <option value="otro">Otro</option>
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Nº Comprobante (opcional)</label>
                <input className="input-field" value={paymentForm.comprobante}
                  onChange={e => setPaymentForm(f => ({ ...f, comprobante: e.target.value }))} />
              </div>
            </div>
            <div className="card-header border-t border-b-0 justify-end gap-2">
              <button onClick={() => setShowPaymentModal(null)} className="btn-secondary">Cancelar</button>
              <button id="btn-confirm-payment" onClick={() => handleAddPayment(showPaymentModal)} className="btn-primary">
                Confirmar pago
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cash report modal */}
      {showCashReport && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowCashReport(false)}>
          <div className="modal-box max-w-2xl animate-scale-in">
            <div className="card-header">
              <h2 className="font-bold text-dark-300">📊 Reporte de Caja</h2>
              <button onClick={() => setShowCashReport(false)} className="btn-ghost p-1">✕</button>
            </div>
            <div className="card-body space-y-4">
              <div className="flex gap-3 items-end">
                <div className="input-group">
                  <label className="input-label">Desde</label>
                  <input type="date" className="input-field" value={cashParams.desde}
                    onChange={e => setCashParams(p => ({ ...p, desde: e.target.value }))} />
                </div>
                <div className="input-group">
                  <label className="input-label">Hasta</label>
                  <input type="date" className="input-field" value={cashParams.hasta}
                    onChange={e => setCashParams(p => ({ ...p, hasta: e.target.value }))} />
                </div>
                <button onClick={loadCashReport} className="btn-primary shrink-0">Consultar</button>
              </div>
              {cashReport && (
                <>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: 'Total cobrado', value: cashReport.totals?.total ?? 0, color: 'bg-brand-500' },
                      { label: 'Efectivo', value: cashReport.totals?.efectivo ?? 0, color: 'bg-green-500' },
                      { label: 'Transferencia', value: cashReport.totals?.transferencia ?? 0, color: 'bg-blue-500' },
                    ].map(s => (
                      <div key={s.label} className={`${s.color} rounded-xl p-4 text-white`}>
                        <p className="text-xs opacity-80 uppercase font-medium">{s.label}</p>
                        <p className="text-xl font-bold">$ {s.value.toLocaleString('es-AR')}</p>
                      </div>
                    ))}
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-surface-50 sticky top-0">
                        <tr>
                          <th className="text-left p-2 text-xs text-gray-500">Fecha</th>
                          <th className="text-left p-2 text-xs text-gray-500">Paciente</th>
                          <th className="text-right p-2 text-xs text-gray-500">Monto</th>
                          <th className="text-left p-2 text-xs text-gray-500">Medio</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-surface-100">
                        {cashReport.payments?.map((p: any) => (
                          <tr key={p.id}>
                            <td className="p-2">{format(parseISO(p.fecha), "d MMM", { locale: es })}</td>
                            <td className="p-2">{p.paciente_apellido}, {p.paciente_nombre}</td>
                            <td className="p-2 text-right font-medium">$ {p.monto.toLocaleString('es-AR')}</td>
                            <td className="p-2 text-gray-500 capitalize">{p.medio}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
