'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Save, ArrowLeft } from 'lucide-react'

interface Props {
  orderId:              string
  currentStatus:        string
  currentPaymentStatus: string
  currentInternalNotes: string
}

const orderStatuses = [
  { value: 'PENDENTE',     label: 'Pendente' },
  { value: 'CONFIRMADO',   label: 'Confirmado' },
  { value: 'EM_SEPARACAO', label: 'Em Separação' },
  { value: 'ENVIADO',      label: 'Enviado' },
  { value: 'ENTREGUE',     label: 'Entregue' },
  { value: 'CANCELADO',    label: 'Cancelado' },
  { value: 'REEMBOLSADO',  label: 'Reembolsado' },
]

const paymentStatuses = [
  { value: 'AGUARDANDO',  label: 'Aguardando' },
  { value: 'PAGO',        label: 'Pago' },
  { value: 'FALHOU',      label: 'Falhou' },
  { value: 'REEMBOLSADO', label: 'Reembolsado' },
  { value: 'CANCELADO',   label: 'Cancelado' },
]

export default function PedidoStatusForm({
  orderId, currentStatus, currentPaymentStatus, currentInternalNotes
}: Props) {
  const router = useRouter()
  const [status,        setStatus]        = useState(currentStatus)
  const [paymentStatus, setPaymentStatus] = useState(currentPaymentStatus)
  const [internalNotes, setInternalNotes] = useState(currentInternalNotes)
  const [loading,  setLoading]  = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error,    setError]    = useState('')

  async function handleSave() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/pedidos/${orderId}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ status, paymentStatus, internalNotes }),
      })
      if (!res.ok) { setError('Erro ao salvar'); return }
      // Salva e volta para a lista atualizada
      router.push('/admin/pedidos')
      router.refresh()
    } catch {
      setError('Erro de conexão')
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete() {
    if (!confirm('Tem certeza que deseja excluir este pedido? Esta ação não pode ser desfeita.')) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/pedidos/${orderId}`, { method: 'DELETE' })
      if (!res.ok) { setError('Erro ao excluir'); return }
      router.push('/admin/pedidos')
      router.refresh()
    } catch {
      setError('Erro de conexão')
    } finally {
      setDeleting(false)
    }
  }

  const selectClass = "w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
  const labelClass  = "block text-xs font-medium text-gray-500 mb-1.5"

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
      <h3 className="font-semibold text-gray-800 text-sm">Atualizar Pedido</h3>

      <div>
        <label className={labelClass}>Status do pedido</label>
        <select value={status} onChange={e => setStatus(e.target.value)} className={selectClass}>
          {orderStatuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      <div>
        <label className={labelClass}>Status do pagamento</label>
        <select value={paymentStatus} onChange={e => setPaymentStatus(e.target.value)} className={selectClass}>
          {paymentStatuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      <div>
        <label className={labelClass}>Notas internas</label>
        <textarea
          value={internalNotes}
          onChange={e => setInternalNotes(e.target.value)}
          rows={3}
          className={`${selectClass} resize-none`}
          placeholder="Notas visíveis apenas para o admin..."
        />
      </div>

      {error && (
        <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
      )}

      {/* Salvar */}
      <button
        onClick={handleSave}
        disabled={loading || deleting}
        className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white py-2.5 rounded-xl font-medium text-sm transition-colors">
        {loading
          ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          : <Save className="w-4 h-4" />
        }
        {loading ? 'Salvando...' : 'Salvar e voltar'}
      </button>

      {/* Voltar sem salvar */}
      <button
        onClick={() => router.push('/admin/pedidos')}
        disabled={loading || deleting}
        className="w-full flex items-center justify-center gap-2 border border-gray-200 hover:bg-gray-50 text-gray-600 py-2.5 rounded-xl font-medium text-sm transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Voltar sem salvar
      </button>

      {/* Divider */}
      <div className="border-t border-gray-100 pt-2">
        <button
          onClick={handleDelete}
          disabled={loading || deleting}
          className="w-full flex items-center justify-center gap-2 border border-red-200 hover:bg-red-50 text-red-500 hover:text-red-600 py-2.5 rounded-xl font-medium text-sm transition-colors disabled:opacity-50">
          {deleting
            ? <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
            : '🗑️'
          }
          {deleting ? 'Excluindo...' : 'Excluir pedido'}
        </button>
      </div>
    </div>
  )
}