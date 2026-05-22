import { useEffect, useState } from 'react'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

export default function PatientBudgetsPanel({ patient }: { patient: any }) {
  const { user } = useAuthStore()
  const [budgets, setBudgets] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showPaymentModal, setShowPaymentModal] = useState<number | null>(null)
  const [paymentForm, setPaymentForm] = useState({ monto: '', medio: 'efectivo', comprobante: '' })
  
  // New budget state
  const [showNewBudget, setShowNewBudget] = useState(false)
  const [newBudgetForm, setNewBudgetForm] = useState({ descripcion: '', pieza_fdi: '', costo_unitario: '' })

  useEffect(() => {
    if (patient) loadBudgets()
  }, [patient])

  const loadBudgets = async () => {
    setLoading(true)
    const res = await window.api.budgets.getByPatient(patient.id)
    if (res.success) setBudgets(res.data ?? [])
    setLoading(false)
  }

  const handleAddPayment = async (budgetId: number) => {
    if (!paymentForm.monto || Number(paymentForm.monto) <= 0) { toast.error('Ingresá un monto válido'); return }
    const res = await window.api.budgets.addPayment({
      presupuesto_id: budgetId,
      paciente_id: patient.id,
      monto: Number(paymentForm.monto),
      medio: paymentForm.medio,
      comprobante: paymentForm.comprobante || null,
      registrado_por: user?.id,
    })
    if (res.success) {
      toast.success('Pago registrado')
      setShowPaymentModal(null)
      setPaymentForm({ monto: '', medio: 'efectivo', comprobante: '' })
      loadBudgets()
      // Dispatch an event to reload patient data in parent if needed
      window.dispatchEvent(new Event('patient-budget-updated'))
    } else {
      toast.error(res.error || 'Error')
    }
  }

  const handleCreateBudget = async () => {
    if (!newBudgetForm.descripcion || !newBudgetForm.costo_unitario) {
      toast.error('Completá descripción y monto')
      return
    }
    
    // Create a new budget with 1 line item, auto-accepted
    const payload = {
      paciente_id: patient.id,
      odontologo_id: user?.id,
      fecha: format(new Date(), 'yyyy-MM-dd'),
      validez_hasta: format(new Date(Date.now() + 30*24*60*60*1000), 'yyyy-MM-dd'),
      total: Number(newBudgetForm.costo_unitario),
      estado: 'aceptado',
      notas: 'Generado rápido desde Historia Clínica',
      lineas: [
        {
          descripcion: newBudgetForm.descripcion,
          pieza_fdi: newBudgetForm.pieza_fdi ? Number(newBudgetForm.pieza_fdi) : null,
          cantidad: 1,
          costo_unitario: Number(newBudgetForm.costo_unitario),
          subtotal: Number(newBudgetForm.costo_unitario)
        }
      ]
    }
    
    const res = await window.api.budgets.create(payload)
    if (res.success) {
      toast.success('Cargo agregado con éxito')
      setShowNewBudget(false)
      setNewBudgetForm({ descripcion: '', pieza_fdi: '', costo_unitario: '' })
      loadBudgets()
      window.dispatchEvent(new Event('patient-budget-updated'))
    } else {
      toast.error(res.error || 'Error al agregar cargo')
    }
  }

  const estadoColors: Record<string, string> = {
    emitido: 'bg-blue-100 text-blue-700',
    aceptado: 'bg-green-100 text-green-700',
    rechazado: 'bg-red-100 text-red-700',
    vencido: 'bg-gray-100 text-gray-600',
  }

  if (loading) return <div className="p-8 text-center text-gray-400">Cargando presupuestos...</div>

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-dark-300">Cargos y Presupuestos</h3>
        <button onClick={() => setShowNewBudget(true)} className="btn-primary text-sm">
          + Agregar cargo / tratamiento
        </button>
      </div>

      {showNewBudget && (
        <div className="card p-4 border-brand-200 bg-brand-50/30">
          <h4 className="text-sm font-semibold text-brand-700 mb-3">Nuevo Cargo Rápido</h4>
          <div className="grid grid-cols-4 gap-3">
            <div className="col-span-2">
              <label className="input-label text-xs">Descripción *</label>
              <input className="input-field text-sm" placeholder="Ej: Resina simple" value={newBudgetForm.descripcion} onChange={e => setNewBudgetForm(f => ({ ...f, descripcion: e.target.value }))} />
            </div>
            <div>
              <label className="input-label text-xs">Pieza (opcional)</label>
              <input type="number" className="input-field text-sm" placeholder="FDI" value={newBudgetForm.pieza_fdi} onChange={e => setNewBudgetForm(f => ({ ...f, pieza_fdi: e.target.value }))} />
            </div>
            <div>
              <label className="input-label text-xs">Importe $ *</label>
              <input type="number" className="input-field text-sm" placeholder="0" value={newBudgetForm.costo_unitario} onChange={e => setNewBudgetForm(f => ({ ...f, costo_unitario: e.target.value }))} />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-3">
            <button onClick={() => setShowNewBudget(false)} className="btn-secondary text-xs">Cancelar</button>
            <button onClick={handleCreateBudget} className="btn-primary text-xs">Guardar y cobrar</button>
          </div>
        </div>
      )}

      {budgets.length === 0 ? (
        <div className="card p-8 text-center text-gray-400">
          <p className="text-4xl mb-2">📄</p>
          <p>Sin presupuestos registrados</p>
        </div>
      ) : (
        <div className="space-y-4">
          {budgets.map(budget => (
            <div key={budget.id} className="card">
              <div className="card-header bg-surface-50 py-2">
                <div className="flex items-center gap-3">
                  <span className={`badge ${estadoColors[budget.estado]}`}>{budget.estado}</span>
                  <span className="text-xs text-gray-500">{format(parseISO(budget.fecha), "d MMM yyyy", { locale: es })}</span>
                </div>
                <button onClick={() => setShowPaymentModal(budget.id)} className="btn-secondary text-xs py-1 px-2">
                  + Registrar pago
                </button>
              </div>
              <div className="p-3">
                <table className="w-full text-xs mb-2">
                  <tbody>
                    {budget.lineas?.map((l: any) => (
                      <tr key={l.id} className="border-b border-surface-50 last:border-0">
                        <td className="py-1 text-gray-600">{l.descripcion}</td>
                        <td className="py-1 text-right text-gray-400">{l.pieza_fdi || ''}</td>
                        <td className="py-1 text-right font-medium text-dark-300">$ {l.subtotal.toLocaleString('es-AR')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="flex justify-between items-center pt-2 border-t border-surface-100 text-sm">
                  <p className="text-gray-500 text-xs">Total: $ {budget.total.toLocaleString('es-AR')}</p>
                  <div className="flex items-center gap-3">
                    <p className="text-green-600 text-xs font-medium">Pagado: $ {budget.total_pagado?.toLocaleString('es-AR') ?? 0}</p>
                    <p className={`font-bold ${budget.saldo_pendiente > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      Saldo: $ {budget.saldo_pendiente?.toLocaleString('es-AR') ?? 0}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Payment modal */}
      {showPaymentModal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowPaymentModal(null)}>
          <div className="modal-box max-w-sm animate-scale-in">
            <div className="card-header">
              <h2 className="font-bold text-dark-300">Registrar pago</h2>
              <button onClick={() => setShowPaymentModal(null)} className="btn-ghost p-1">✕</button>
            </div>
            <div className="card-body space-y-4">
              <div className="input-group">
                <label className="input-label">Monto a pagar *</label>
                <input type="number" className="input-field" placeholder="0" value={paymentForm.monto}
                  onChange={e => setPaymentForm(f => ({ ...f, monto: e.target.value }))} />
              </div>
              <div className="input-group">
                <label className="input-label">Medio de pago</label>
                <select className="input-field" value={paymentForm.medio} onChange={e => setPaymentForm(f => ({ ...f, medio: e.target.value }))}>
                  <option value="efectivo">Efectivo</option>
                  <option value="transferencia">Transferencia</option>
                  <option value="otro">Otro</option>
                </select>
              </div>
              <button onClick={() => handleAddPayment(showPaymentModal)} className="btn-primary w-full justify-center">
                Confirmar pago
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
