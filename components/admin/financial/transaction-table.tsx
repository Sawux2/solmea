'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Search, Plus, Edit, Trash2, TrendingUp, TrendingDown, DollarSign, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react'

interface Transaction {
  id: string
  type: string
  amount: number
  description: string
  paymentMethod: string | null
  date: string
  category: string | null
  order: { id: string; orderNumber: string } | null
  createdBy: { id: string; name: string } | null
}

interface Resumo {
  receitas: number
  despesas: number
  saldo: number
}

const paymentLabels: Record<string, string> = {
  PIX:            '💠 PIX',
  CARTAO_CREDITO: '💳 Crédito',
  CARTAO_DEBITO:  '💳 Débito',
  BOLETO:         '📄 Boleto',
  TRANSFERENCIA:  '🏦 Transferência',
  DINHEIRO:       '💵 Dinheiro',
}

function formatBRL(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function getLast12Months() {
  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date()
    d.setDate(1)
    d.setMonth(d.getMonth() - i)
    return {
      value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }),
      month: String(d.getMonth() + 1),
      year:  String(d.getFullYear()),
    }
  })
}

export default function FinanceiroTable() {
  const months = getLast12Months()
  const [selectedMonth, setSelectedMonth] = useState(months[0].value)
  const [transactions, setTransactions]   = useState<Transaction[]>([])
  const [resumo, setResumo]               = useState<Resumo>({ receitas: 0, despesas: 0, saldo: 0 })
  const [total, setTotal]                 = useState(0)
  const [loading, setLoading]             = useState(true)
  const [search, setSearch]               = useState('')
  const [typeFilter, setTypeFilter]       = useState('')

  const current = months.find(m => m.value === selectedMonth) || months[0]

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        search,
        type:     typeFilter,
        month:    current.month,
        year:     current.year,
        pageSize: '50',
      })
      const res  = await fetch(`/api/financeiro?${params}`)
      const json = await res.json()
      setTransactions(json.data   || [])
      setTotal(json.total         || 0)
      setResumo(json.resumo       || { receitas: 0, despesas: 0, saldo: 0 })
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [search, typeFilter, current.month, current.year])

  useEffect(() => {
    const t = setTimeout(fetchData, 300)
    return () => clearTimeout(t)
  }, [fetchData])

  async function handleDelete(id: string) {
    if (!confirm('Deseja remover este lançamento?')) return
    setTransactions(prev => prev.filter(t => t.id !== id))
    await fetch(`/api/financeiro/${id}`, { method: 'DELETE' })
  }

  const monthIdx = months.findIndex(m => m.value === selectedMonth)

  return (
    <div className="space-y-4">

      {/* Navegação de mês */}
      <div className="bg-white rounded-2xl border border-gray-100 p-3 shadow-sm flex items-center gap-3 flex-wrap">
        <button onClick={() => monthIdx < months.length - 1 && setSelectedMonth(months[monthIdx + 1].value)}
          disabled={monthIdx >= months.length - 1}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 disabled:opacity-30 transition-colors">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <select value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}
          className="flex-1 text-sm font-semibold text-gray-800 border-none outline-none bg-transparent capitalize text-center cursor-pointer">
          {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select>
        <button onClick={() => monthIdx > 0 && setSelectedMonth(months[monthIdx - 1].value)}
          disabled={monthIdx <= 0}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 disabled:opacity-30 transition-colors">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-gray-500">Receitas</p>
            <div className="w-9 h-9 bg-green-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-green-600">{formatBRL(resumo.receitas)}</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-gray-500">Despesas</p>
            <div className="w-9 h-9 bg-red-100 rounded-xl flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-red-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-red-600">{formatBRL(resumo.despesas)}</p>
        </div>

        <div className={`rounded-2xl border p-5 shadow-sm ${
          resumo.saldo >= 0 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
        }`}>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-gray-500">Saldo</p>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              resumo.saldo >= 0 ? 'bg-green-100' : 'bg-red-100'
            }`}>
              <DollarSign className={`w-5 h-5 ${resumo.saldo >= 0 ? 'text-green-600' : 'text-red-600'}`} />
            </div>
          </div>
          <p className={`text-2xl font-bold ${resumo.saldo >= 0 ? 'text-green-700' : 'text-red-700'}`}>
            {formatBRL(resumo.saldo)}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {resumo.saldo >= 0 ? '✓ Positivo' : '⚠ Negativo'}
          </p>
        </div>
      </div>

      {/* Barra de filtros */}
      <div className="bg-white rounded-2xl border border-gray-100 p-3 shadow-sm flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-45">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Buscar descrição..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500" />
        </div>

        <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
          {[
            { key: '',        label: 'Todos' },
            { key: 'RECEITA', label: '↑ Receitas' },
            { key: 'DESPESA', label: '↓ Despesas' },
          ].map(t => (
            <button key={t.key} onClick={() => setTypeFilter(t.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                typeFilter === t.key ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500'
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        <Link href="/admin/financeiro/novo"
          className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Novo Lançamento</span>
          <span className="sm:hidden">Novo</span>
        </Link>
      </div>

      {/* Tabela */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <p className="font-semibold text-gray-800 text-sm">
            {total} lançamento{total !== 1 ? 's' : ''}
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-sm">Nenhum lançamento neste período</p>
            <Link href="/admin/financeiro/novo"
              className="mt-2 inline-block text-sm text-red-600 hover:underline">
              Adicionar lançamento →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                <tr>
                  <th className="px-5 py-3 text-left">Descrição</th>
                  <th className="px-5 py-3 text-left hidden md:table-cell">Categoria</th>
                  <th className="px-5 py-3 text-left hidden md:table-cell">Pagamento</th>
                  <th className="px-5 py-3 text-left hidden lg:table-cell">Origem</th>
                  <th className="px-5 py-3 text-left">Data</th>
                  <th className="px-5 py-3 text-right">Valor</th>
                  <th className="px-5 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {transactions.map(t => (
                  <tr key={t.id} className="hover:bg-gray-50 transition-colors">

                    {/* Descrição */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${
                          t.type === 'RECEITA' ? 'bg-green-500' : 'bg-red-500'
                        }`} />
                        <p className="font-medium text-gray-900">{t.description}</p>
                      </div>
                    </td>

                    {/* Categoria */}
                    <td className="px-5 py-4 hidden md:table-cell">
                      {t.category
                        ? <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">{t.category}</span>
                        : <span className="text-gray-400">—</span>
                      }
                    </td>

                    {/* Pagamento */}
                    <td className="px-5 py-4 hidden md:table-cell text-xs text-gray-500">
                      {t.paymentMethod ? paymentLabels[t.paymentMethod] || t.paymentMethod : '—'}
                    </td>

                    {/* Origem — link para o pedido se vier da loja */}
                    <td className="px-5 py-4 hidden lg:table-cell">
                      {t.order ? (
                        <Link href={`/admin/pedidos/${t.order.id}`}
                          className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded-full transition-colors font-medium">
                          🛒 {t.order.orderNumber}
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      ) : (
                        <span className="text-xs text-gray-400">Manual</span>
                      )}
                    </td>

                    {/* Data */}
                    <td className="px-5 py-4 text-sm text-gray-500">
                      {new Date(t.date).toLocaleDateString('pt-BR')}
                    </td>

                    {/* Valor */}
                    <td className="px-5 py-4 text-right">
                      <span className={`font-semibold ${
                        t.type === 'RECEITA' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {t.type === 'RECEITA' ? '+' : '-'} {formatBRL(t.amount)}
                      </span>
                    </td>

                    {/* Ações */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/admin/financeiro/${t.id}/editar`}
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-orange-600 transition-colors">
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button onClick={() => handleDelete(t.id)}
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-red-600 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}