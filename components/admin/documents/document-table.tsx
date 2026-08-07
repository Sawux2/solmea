'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Search, Plus, Edit, Trash2 } from 'lucide-react'
import ExpiryBadge from './expiry-badge'

interface Document {
  id: string
  name: string
  type: string
  protocol: string | null
  expirationDate: string | null
  issueDate: string | null
  customer: { id: string; name: string; companyName: string | null }
  project: { id: string; name: string; projectNumber: string } | null
}

// Alinhado com o enum DocumentType do schema.prisma
const typeLabels: Record<string, string> = {
  AVCB: 'AVCB',
  CLCB: 'CLCB',
  ALVARA: 'Alvará',
  PROJETO_TECNICO: 'Proj. Técnico',
  LAUDO: 'Laudo',
  ART_RRT: 'ART/RRT',
  CERTIFICADO_BRIGADA: 'Cert. Brigada',
  NOTA_FISCAL: 'Nota Fiscal',
  CONTRATO: 'Contrato',
  OUTROS: 'Outros',
}

export default function DocumentTable() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')

  const fetchDocuments = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        search,
        status: statusFilter,
        type: typeFilter,
        pageSize: '50'
      })
      const res = await fetch(`/api/documentos?${params}`)
      const data = await res.json()
      setDocuments(data.data || [])
      setTotal(data.total || 0)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [search, statusFilter, typeFilter])

  useEffect(() => {
    const timer = setTimeout(fetchDocuments, 300)
    return () => clearTimeout(timer)
  }, [fetchDocuments])

  async function handleDelete(id: string) {
    if (!confirm('Deseja remover este documento?')) return
    setDocuments(prev => prev.filter(d => d.id !== id))
    await fetch(`/api/documentos/${id}`, { method: 'DELETE' })
  }

  return (
    <div className="space-y-4">

      {/* Filtros rápidos de status */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { key: '', label: 'Todos', color: 'bg-gray-100 text-gray-700' },
          { key: 'vencido', label: '⚠ Vencidos', color: 'bg-red-100 text-red-700' },
          { key: 'a_vencer', label: '⏰ A vencer (30d)', color: 'bg-yellow-100 text-yellow-700' },
          { key: 'vigente', label: '✓ Vigentes', color: 'bg-green-100 text-green-700' },
        ].map(s => (
          <button key={s.key} onClick={() => setStatusFilter(s.key)}
            className={`p-3 rounded-xl text-center text-sm font-medium transition-all border-2 ${
              statusFilter === s.key ? 'border-red-500 shadow-sm' : 'border-transparent'
            } ${s.color}`}>
            {s.label}
          </button>
        ))}
      </div>

      {/* Barra de busca */}
      <div className="bg-white rounded-2xl border border-gray-100 p-3 shadow-sm flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-45">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nome, cliente, protocolo..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500" />
        </div>
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500">
          <option value="">Todos os tipos</option>
          <option value="AVCB">AVCB</option>
          <option value="CLCB">CLCB</option>
          <option value="ALVARA">Alvará</option>
          <option value="PROJETO_TECNICO">Projeto Técnico</option>
          <option value="LAUDO">Laudo</option>
          <option value="ART_RRT">ART / RRT</option>
          <option value="CERTIFICADO_BRIGADA">Cert. Brigada</option>
          <option value="NOTA_FISCAL">Nota Fiscal</option>
          <option value="CONTRATO">Contrato</option>
          <option value="OUTROS">Outros</option>
        </select>
        <Link href="/admin/documentos/novo"
          className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Novo Documento</span>
          <span className="sm:hidden">Novo</span>
        </Link>
      </div>

      {/* Tabela */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <p className="text-sm font-semibold text-gray-800">
            {total} documento{total !== 1 ? 's' : ''}
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : documents.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-sm">Nenhum documento encontrado</p>
            <Link href="/admin/documentos/novo" className="mt-2 inline-block text-sm text-red-600 hover:underline">
              Cadastrar primeiro documento →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                <tr>
                  <th className="px-5 py-3 text-left">Documento</th>
                  <th className="px-5 py-3 text-left">Cliente</th>
                  <th className="px-5 py-3 text-left hidden md:table-cell">Projeto</th>
                  <th className="px-5 py-3 text-left">Vencimento</th>
                  <th className="px-5 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {documents.map(doc => (
                  <tr key={doc.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">{doc.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-gray-400">
                          {typeLabels[doc.type] || doc.type}
                        </span>
                        {doc.protocol && (
                          <span className="text-xs text-gray-300">· {doc.protocol}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <Link href={`/admin/clientes/${doc.customer.id}`}
                        className="hover:text-red-600 transition-colors">
                        <p className="font-medium text-gray-900">{doc.customer.name}</p>
                        {doc.customer.companyName && (
                          <p className="text-xs text-gray-400">{doc.customer.companyName}</p>
                        )}
                      </Link>
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell">
                      {doc.project ? (
                        <Link href={`/admin/projetos/${doc.project.id}`}
                          className="text-xs text-red-600 hover:underline">
                          {doc.project.projectNumber}
                        </Link>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <ExpiryBadge expirationDate={doc.expirationDate} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/admin/documentos/${doc.id}/editar`}
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-orange-600 transition-colors">
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button onClick={() => handleDelete(doc.id)}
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