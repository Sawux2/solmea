'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Trash2 } from 'lucide-react'

interface Customer { id: string; name: string; companyName: string | null }
interface Service { id: string; name: string; basePrice: number | null }
interface QuoteItem { serviceId: string; name: string; quantity: number; unitPrice: number | string; notes: string }
interface QuoteFormProps {
  initialData?: Record<string, unknown>
  quoteId?: string
  preselectedCustomerId?: string
}

export default function QuoteForm({ initialData, quoteId, preselectedCustomerId }: QuoteFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [customers, setCustomers] = useState<Customer[]>([])
  const [services, setServices] = useState<Service[]>([])

  const [form, setForm] = useState({
    customerId: (initialData?.customerId as string) || preselectedCustomerId || '',
    status: (initialData?.status as string) || 'NOVO',
    description: (initialData?.description as string) || '',
    estimatedValue: (initialData?.estimatedValue as string) || '',
    validUntil: initialData?.validUntil
  ? new Date(initialData.validUntil as string).toISOString().split('T')[0]
  : '',
    notes: (initialData?.notes as string) || '',
    internalNotes: (initialData?.internalNotes as string) || '',
  })

  const [items, setItems] = useState<QuoteItem[]>(
    (initialData?.items as QuoteItem[]) || []
  )

  useEffect(() => {
    // Busca clientes e serviços para os selects
    fetch('/api/clientes?pageSize=100')
      .then(r => r.json())
      .then(d => setCustomers(d.data || []))

    fetch('/api/servicos?pageSize=100')
      .then(r => r.json())
      .then(d => setServices(d.data || []))
  }, [])

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  function addItem() {
    setItems(prev => [...prev, { serviceId: '', name: '', quantity: 1, unitPrice: '', notes: '' }])
  }

  function removeItem(index: number) {
    setItems(prev => prev.filter((_, i) => i !== index))
  }

  function updateItem(index: number, field: string, value: string | number) {
    setItems(prev => prev.map((item, i) => {
      if (i !== index) return item
      const updated = { ...item, [field]: value }
      // Quando seleciona serviço, preenche nome e preço automaticamente
      if (field === 'serviceId' && value) {
        const service = services.find(s => s.id === value)
        if (service) {
          updated.name = service.name
          updated.unitPrice = service.basePrice || ''
        }
      }
      return updated
    }))
  }

  // Calcula total automático dos itens
  const totalItems = items.reduce((sum, item) => {
    return sum + (Number(item.quantity) * Number(item.unitPrice || 0))
  }, 0)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const url = quoteId ? `/api/orcamentos/${quoteId}` : '/api/orcamentos'
      const method = quoteId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          estimatedValue: form.estimatedValue ? parseFloat(String(form.estimatedValue)) : null,
          validUntil: form.validUntil ? new Date(form.validUntil).toISOString() : null,
          items: items.filter(i => i.name),
        }),
      })

      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Erro ao salvar'); return }

      router.push('/admin/orcamentos')
      router.refresh()
    } catch {
      setError('Erro de conexão')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
  const labelClass = "block text-xs font-medium text-gray-600 mb-1"

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      {/* Cliente + Status */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4">Informações Gerais</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className={labelClass}>Cliente *</label>
            <select name="customerId" value={form.customerId} onChange={handleChange} required className={inputClass}>
              <option value="">Selecione o cliente</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}{c.companyName ? ` — ${c.companyName}` : ''}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-400 mt-1">
              Não encontrou? <a href="/admin/clientes/novo" className="text-red-600 hover:underline">Cadastrar novo cliente →</a>
            </p>
          </div>
          <div>
            <label className={labelClass}>Status</label>
            <select name="status" value={form.status} onChange={handleChange} className={inputClass}>
              <option value="NOVO">Novo</option>
              <option value="EM_ANALISE">Em análise</option>
              <option value="ENVIADO">Enviado</option>
              <option value="RECUSADO">Recusado</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Válido até</label>
            <input type="date" name="validUntil" value={form.validUntil} onChange={handleChange} className={inputClass} />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Descrição do serviço solicitado</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={3} className={inputClass}
              placeholder="Descreva o que o cliente precisa..." />
          </div>
        </div>
      </div>

      {/* Itens do orçamento */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800">Itens do Orçamento</h3>
          <button type="button" onClick={addItem}
            className="flex items-center gap-1 text-sm text-red-600 hover:text-red-700 font-medium">
            <Plus className="w-4 h-4" /> Adicionar item
          </button>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-xl">
            <p className="text-sm text-gray-400">Nenhum item adicionado</p>
            <button type="button" onClick={addItem}
              className="mt-2 text-sm text-red-600 hover:underline">
              + Adicionar primeiro item
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item, index) => (
              <div key={index} className="grid grid-cols-12 gap-2 items-start p-3 bg-gray-50 rounded-xl">
                <div className="col-span-12 md:col-span-4">
                  <label className={labelClass}>Serviço (opcional)</label>
                  <select
                    value={item.serviceId}
                    onChange={e => updateItem(index, 'serviceId', e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Selecionar serviço...</option>
                    {services.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-12 md:col-span-3">
                  <label className={labelClass}>Descrição *</label>
                  <input
                    value={item.name}
                    onChange={e => updateItem(index, 'name', e.target.value)}
                    placeholder="Nome do item"
                    className={inputClass}
                    required
                  />
                </div>
                <div className="col-span-4 md:col-span-1">
                  <label className={labelClass}>Qtd</label>
                  <input
                    type="number" min="1"
                    value={item.quantity}
                    onChange={e => updateItem(index, 'quantity', parseInt(e.target.value))}
                    className={inputClass}
                  />
                </div>
                <div className="col-span-7 md:col-span-3">
                  <label className={labelClass}>Valor unit. (R$)</label>
                  <input
                    type="number" min="0" step="0.01"
                    value={item.unitPrice}
                    onChange={e => updateItem(index, 'unitPrice', e.target.value)}
                    placeholder="0,00"
                    className={inputClass}
                  />
                </div>
                <div className="col-span-1 flex items-end pb-0.5">
                  <button type="button" onClick={() => removeItem(index)}
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            {/* Total calculado */}
            <div className="flex justify-end pt-2 border-t border-gray-100">
              <div className="text-right">
                <p className="text-xs text-gray-500">Total dos itens</p>
                <p className="text-lg font-bold text-gray-900">
                  R$ {totalItems.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Valor e observações */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4">Valores e Observações</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Valor estimado (R$)</label>
            <input type="number" min="0" step="0.01" name="estimatedValue"
              value={form.estimatedValue} onChange={handleChange}
              placeholder="0,00" className={inputClass} />
            <p className="text-xs text-gray-400 mt-1">
              {totalItems > 0 && `Sugerido pelos itens: R$ ${totalItems.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
            </p>
          </div>
          <div>
            <label className={labelClass}>Observações para o cliente</label>
            <textarea name="notes" value={form.notes} onChange={handleChange}
              rows={3} className={inputClass} placeholder="Condições, prazos, garantias..." />
          </div>
          <div>
            <label className={labelClass}>Notas internas (não visível ao cliente)</label>
            <textarea name="internalNotes" value={form.internalNotes} onChange={handleChange}
              rows={3} className={inputClass} placeholder="Anotações da equipe..." />
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      <div className="flex gap-3 justify-end">
        <button type="button" onClick={() => router.back()}
          className="px-5 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
          Cancelar
        </button>
        <button type="submit" disabled={loading}
          className="px-6 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors disabled:opacity-50">
          {loading ? 'Salvando...' : quoteId ? 'Salvar Alterações' : 'Criar Orçamento'}
        </button>
      </div>
    </form>
  )
}