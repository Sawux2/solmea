'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface TransactionFormProps {
  initialData?: Record<string, unknown>
  transactionId?: string
}

const categories = {
  RECEITA: [
    'Serviço AVCB', 'Serviço CLCB', 'Recarga de Extintor',
    'Venda de Extintor', 'Treinamento de Brigada', 'Projeto Técnico',
    'Consultoria', 'Outros Serviços',
  ],
  DESPESA: [
    'Fornecedores', 'Salários', 'Aluguel', 'Combustível',
    'Equipamentos', 'Marketing', 'Impostos', 'Telefone / Internet',
    'Material de Escritório', 'Outros',
  ],
}

const paymentMethods = [
  { value: 'PIX',              label: '💠 PIX' },
  { value: 'CARTAO_CREDITO',   label: '💳 Cartão de Crédito' },
  { value: 'CARTAO_DEBITO',    label: '💳 Cartão de Débito' },
  { value: 'BOLETO',           label: '📄 Boleto' },
  { value: 'TRANSFERENCIA',    label: '🏦 Transferência' },
  { value: 'DINHEIRO',         label: '💵 Dinheiro' },
]

function toDateInput(value: unknown): string {
  if (!value) return new Date().toISOString().split('T')[0]
  return new Date(value as string).toISOString().split('T')[0]
}

export default function TransactionForm({ initialData, transactionId }: TransactionFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const [form, setForm] = useState({
    type:          (initialData?.type          as string) || 'RECEITA',
    amount:        String(initialData?.amount  as number || ''),
    description:   (initialData?.description  as string) || '',
    paymentMethod: (initialData?.paymentMethod as string) || '',
    date:          toDateInput(initialData?.date),
    category:      (initialData?.category     as string) || '',
  })

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target
    setForm(prev => ({
      ...prev,
      [name]: value,
      // Reset categoria ao trocar tipo
      ...(name === 'type' ? { category: '' } : {}),
    }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.amount || parseFloat(form.amount) <= 0) {
      setError('Informe um valor válido')
      return
    }
    setLoading(true)
    setError('')

    try {
      const url    = transactionId ? `/api/financeiro/${transactionId}` : '/api/financeiro'
      const method = transactionId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type:          form.type,
          amount:        form.amount,
          description:   form.description,
          paymentMethod: form.paymentMethod || null,
          date:          form.date,
          category:      form.category || null,
        }),
      })

      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Erro ao salvar'); return }

      router.push('/admin/financeiro')
      router.refresh()
    } catch {
      setError('Erro de conexão')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
  const labelClass = "block text-xs font-medium text-gray-600 mb-1"
  const currentCategories = categories[form.type as keyof typeof categories] || []

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4">Dados do Lançamento</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* Tipo — toggle visual */}
          <div className="md:col-span-2">
            <label className={labelClass}>Tipo *</label>
            <div className="flex gap-3">
              <button type="button"
                onClick={() => setForm(prev => ({ ...prev, type: 'RECEITA', category: '' }))}
                className={`flex-1 py-3 rounded-xl text-sm font-semibold border-2 transition-all ${
                  form.type === 'RECEITA'
                    ? 'bg-green-50 border-green-500 text-green-700'
                    : 'bg-gray-50 border-gray-200 text-gray-400 hover:border-gray-300'
                }`}>
                ↑ Receita
              </button>
              <button type="button"
                onClick={() => setForm(prev => ({ ...prev, type: 'DESPESA', category: '' }))}
                className={`flex-1 py-3 rounded-xl text-sm font-semibold border-2 transition-all ${
                  form.type === 'DESPESA'
                    ? 'bg-red-50 border-red-500 text-red-700'
                    : 'bg-gray-50 border-gray-200 text-gray-400 hover:border-gray-300'
                }`}>
                ↓ Despesa
              </button>
            </div>
          </div>

          {/* Valor */}
          <div>
            <label className={labelClass}>Valor (R$) *</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">R$</span>
              <input
                type="number"
                name="amount"
                value={form.amount}
                onChange={handleChange}
                required
                min="0.01"
                step="0.01"
                className={`${inputClass} pl-9`}
                placeholder="0,00"
              />
            </div>
          </div>

          {/* Data */}
          <div>
            <label className={labelClass}>Data *</label>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>

          {/* Descrição */}
          <div className="md:col-span-2">
            <label className={labelClass}>Descrição *</label>
            <input
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              className={inputClass}
              placeholder={form.type === 'RECEITA' ? 'Ex: Serviço AVCB — Empresa XYZ' : 'Ex: Compra de extintores'}
            />
          </div>

          {/* Categoria */}
          <div>
            <label className={labelClass}>Categoria</label>
            <select name="category" value={form.category} onChange={handleChange} className={inputClass}>
              <option value="">Sem categoria</option>
              {currentCategories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Forma de pagamento */}
          <div>
            <label className={labelClass}>Forma de Pagamento</label>
            <select name="paymentMethod" value={form.paymentMethod} onChange={handleChange} className={inputClass}>
              <option value="">Não informado</option>
              {paymentMethods.map(m => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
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
          className={`px-6 py-2 rounded-lg text-white text-sm font-medium transition-colors disabled:opacity-50 ${
            form.type === 'RECEITA' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
          }`}>
          {loading ? 'Salvando...' : transactionId ? 'Salvar Alterações' : `Lançar ${form.type === 'RECEITA' ? 'Receita' : 'Despesa'}`}
        </button>
      </div>
    </form>
  )
}