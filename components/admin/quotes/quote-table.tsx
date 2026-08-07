'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Search, Plus, Eye, Edit, Trash2, CheckCircle, FileDown } from 'lucide-react'
import QuoteStatusBadge from './quote-status-badge'

interface Quote {
  id: string
  quoteNumber: string
  status: string
  estimatedValue: number | null
  finalValue: number | null
  validUntil: string | null
  createdAt: string
  customer: { id: string; name: string; companyName: string | null }
  items: { id: string }[]
  _count: { projects: number }
}

export default function QuoteTable() {
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)

  const fetchQuotes = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ search, status, page: String(page), pageSize: '20' })
      const res = await fetch(`/api/orcamentos?${params}`)
      const data = await res.json()
      setQuotes(data.data || [])
      setTotal(data.total || 0)
    } catch (error) {
      console.error('Erro ao buscar orçamentos:', error)
    } finally {
      setLoading(false)
    }
  }, [search, status, page])

  useEffect(() => {
    const timer = setTimeout(fetchQuotes, 300)
    return () => clearTimeout(timer)
  }, [fetchQuotes])

  async function handleDelete(id: string) {
    if (!confirm('Deseja remover este orçamento?')) return
    await fetch(`/api/orcamentos/${id}`, { method: 'DELETE' })
    fetchQuotes()
  }

  async function handleDownloadPdf(id: string, quoteNumber: string) {
    setDownloadingId(id)
    try {
      const res = await fetch(`/api/orcamentos/${id}/pdf`)
      if (!res.ok) {
        alert('Erro ao gerar PDF')
        return
      }
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `orcamento-${quoteNumber}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch {
      alert('Erro de conexão')
    } finally {
      setDownloadingId(null)
    }
  }

  const statusCounts = quotes.reduce((acc, q) => {
    acc[q.status] = (acc[q.status] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  return (
    <div className="space-y-4">

      {/* Funil de status */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {[
          { key: '', label: 'Todos', color: 'bg-gray-100 text-gray-700' },
          { key: 'NOVO', label: 'Novos', color: 'bg-blue-100 text-blue-700' },
          { key: 'EM_ANALISE', label: 'Em análise', color: 'bg-yellow-100 text-yellow-700' },
          { key: 'ENVIADO', label: 'Enviados', color: 'bg-purple-100 text-purple-700' },
          { key: 'APROVADO', label: 'Aprovados', color: 'bg-green-100 text-green-700' },
          { key: 'RECUSADO', label: 'Recusados', color: 'bg-red-100 text-red-700' },
        ].map(s => (
          <button key={s.key} onClick={() => { setStatus(s.key); setPage(1) }}
            className={`p-3 rounded-xl text-center transition-all border-2 ${
              status === s.key ? 'border-red-500 shadow-sm' : 'border-transparent'
            } ${s.color}`}>
            <p className="text-lg font-bold">{s.key ? (statusCounts[s.key] || 0) : total}</p>
            <p className="text-xs">{s.label}</p>
          </button>
        ))}
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Buscar por número, cliente, descrição..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500" />
        </div>
        <Link href="/admin/orcamentos/novo"
          className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors">
          <Plus className="w-4 h-4" /> Novo Orçamento
        </Link>
      </div>

      {/* Tabela */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800">{total} orçamento{total !== 1 ? 's' : ''}</h3>
        </div>

        {loading ? (
          <div className="text-center py-16 text-gray-400">
            <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm">Carregando...</p>
          </div>
        ) : quotes.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-sm">Nenhum orçamento encontrado</p>
            <Link href="/admin/orcamentos/novo" className="mt-2 inline-block text-sm text-red-600 hover:underline">
              Criar primeiro orçamento →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                <tr>
                  <th className="px-5 py-3 text-left">Orçamento</th>
                  <th className="px-5 py-3 text-left">Cliente</th>
                  <th className="px-5 py-3 text-left hidden md:table-cell">Valor</th>
                  <th className="px-5 py-3 text-left hidden lg:table-cell">Validade</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {quotes.map(quote => (
                  <tr key={quote.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4">
                      <div>
                        <p className="font-medium text-gray-900">{quote.quoteNumber}</p>
                        <p className="text-xs text-gray-400">{quote.items.length} item(s)</p>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <Link href={`/admin/clientes/${quote.customer.id}`}
                        className="hover:text-red-600 transition-colors">
                        <p className="font-medium text-gray-900">{quote.customer.name}</p>
                        {quote.customer.companyName && (
                          <p className="text-xs text-gray-400">{quote.customer.companyName}</p>
                        )}
                      </Link>
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell">
                      {(quote.finalValue || quote.estimatedValue) ? (
                        <span className="font-medium text-gray-900">
                          R$ {(quote.finalValue || quote.estimatedValue)!.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell">
                      {quote.validUntil ? (
                        <span className={`text-sm ${new Date(quote.validUntil) < new Date() ? 'text-red-500' : 'text-gray-600'}`}>
                          {new Date(quote.validUntil).toLocaleDateString('pt-BR')}
                        </span>
                      ) : <span className="text-gray-400">—</span>}
                    </td>
                    <td className="px-5 py-4">
                      <QuoteStatusBadge status={quote.status} />
                      {quote._count.projects > 0 && (
                        <p className="text-xs text-green-600 mt-1">✓ Projeto criado</p>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">

                        <Link href={`/admin/orcamentos/${quote.id}`}
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-blue-600 transition-colors" title="Ver detalhes">
                          <Eye className="w-4 h-4" />
                        </Link>

                        <Link href={`/admin/orcamentos/${quote.id}/editar`}
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-orange-600 transition-colors" title="Editar">
                          <Edit className="w-4 h-4" />
                        </Link>

                        {quote.status !== 'APROVADO' && (
                          <Link href={`/admin/orcamentos/${quote.id}`}
                            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-green-600 transition-colors" title="Aprovar">
                            <CheckCircle className="w-4 h-4" />
                          </Link>
                        )}

                        <button
                          onClick={() => handleDownloadPdf(quote.id, quote.quoteNumber)}
                          disabled={downloadingId === quote.id}
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-800 transition-colors disabled:opacity-40"
                          title="Baixar PDF"
                        >
                          {downloadingId === quote.id ? (
                            <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <FileDown className="w-4 h-4" />
                          )}
                        </button>

                        <button onClick={() => handleDelete(quote.id)}
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-red-600 transition-colors" title="Remover">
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