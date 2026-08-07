'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Search, Plus, List, LayoutGrid, ChevronLeft, ChevronRight, Eye, Edit, Trash2 } from 'lucide-react'
import KanbanCard from './kanban-card'

interface Project {
  id: string
  projectNumber: string
  name: string
  type: string
  status: string
  deadline: string | null
  createdAt: string
  customer: { id: string; name: string; companyName: string | null }
  responsible: { id: string; name: string } | null
  quote: { id: string; quoteNumber: string } | null
  _count: { documents: number; appointments: number }
}

interface KanbanData {
  BACKLOG: Project[]
  EM_ANDAMENTO: Project[]
  AGUARDANDO_CLIENTE: Project[]
  EM_REVISAO: Project[]
}

const kanbanColumns = [
  { status: 'BACKLOG', title: 'Backlog', color: 'bg-gray-100 text-gray-700', dot: 'bg-gray-400', next: 'EM_ANDAMENTO', nextLabel: 'Iniciar' },
  { status: 'EM_ANDAMENTO', title: 'Em Andamento', color: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500', next: 'AGUARDANDO_CLIENTE', nextLabel: 'Aguardando' },
  { status: 'AGUARDANDO_CLIENTE', title: 'Aguard. Cliente', color: 'bg-yellow-100 text-yellow-700', dot: 'bg-yellow-500', next: 'EM_REVISAO', nextLabel: 'Revisar' },
  { status: 'EM_REVISAO', title: 'Em Revisão', color: 'bg-purple-100 text-purple-700', dot: 'bg-purple-500', next: 'CONCLUIDO', nextLabel: 'Concluir' },
]

const typeLabels: Record<string, string> = {
  AVCB: 'AVCB', CLCB: 'CLCB', BRIGADA_INCENDIO: 'Brigada',
  ALVARA_FUNCIONAMENTO: 'Alvará', PROJETO_SPDA: 'SPDA',
  PROJETO_HIDRAULICO: 'Hidráulico', PROJETO_TECNICO: 'Proj. Técnico',
  SINALIZACAO: 'Sinalização', RECARGA_EXTINTOR: 'Recarga',
  VENDA_EXTINTOR: 'Extintor', OUTROS: 'Outros',
}

const statusColors: Record<string, string> = {
  CONCLUIDO: 'bg-green-100 text-green-700',
  CANCELADO: 'bg-red-100 text-red-700',
}

const statusLabels: Record<string, string> = {
  CONCLUIDO: 'Concluído',
  CANCELADO: 'Cancelado',
}

function getLast12Months() {
  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date()
    d.setDate(1)
    d.setMonth(d.getMonth() - i)
    return {
      value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
    }
  })
}

export default function KanbanBoard() {
  const [tab, setTab] = useState<'kanban' | 'historico'>('kanban')
  const [kanbanData, setKanbanData] = useState<KanbanData | null>(null)
  const [historyProjects, setHistoryProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [selectedMonth, setSelectedMonth] = useState(getLast12Months()[0].value)
  const [totalKanban, setTotalKanban] = useState(0)
  const [totalHistory, setTotalHistory] = useState(0)
  const [mobileCol, setMobileCol] = useState(0)

  const months = getLast12Months()

  const fetchKanban = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ search, type: typeFilter, view: 'kanban' })
      const res = await fetch(`/api/projetos?${params}`)
      const json = await res.json()
      setKanbanData(json.data)
      setTotalKanban(json.total)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [search, typeFilter])

  const fetchHistory = useCallback(async () => {
    setLoading(true)
    try {
      const [year, month] = selectedMonth.split('-')
      const params = new URLSearchParams({ search, type: typeFilter, view: 'list', month, year, statusGroup: 'historico' })
      const res = await fetch(`/api/projetos?${params}`)
      const json = await res.json()
      setHistoryProjects(json.data || [])
      setTotalHistory(json.total || 0)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [search, typeFilter, selectedMonth])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (tab === 'kanban') fetchKanban()
      else fetchHistory()
    }, 300)
    return () => clearTimeout(timer)
  }, [tab, fetchKanban, fetchHistory])

  async function handleStatusChange(id: string, newStatus: string) {
    setKanbanData(prev => {
      if (!prev) return prev
      const updated = { ...prev }
      let moved: Project | undefined
      for (const col of Object.keys(updated) as (keyof KanbanData)[]) {
        const idx = updated[col].findIndex((p: Project) => p.id === id)
        if (idx !== -1) {
          moved = { ...updated[col][idx], status: newStatus }
          updated[col] = updated[col].filter((_: Project, i: number) => i !== idx)
          break
        }
      }
      if (moved && newStatus in updated) {
        updated[newStatus as keyof KanbanData] = [moved, ...updated[newStatus as keyof KanbanData]]
      }
      return updated
    })
    try {
      await fetch(`/api/projetos/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (newStatus === 'CONCLUIDO' || newStatus === 'CANCELADO') {
        setTotalKanban(prev => Math.max(0, prev - 1))
      }
    } catch {
      fetchKanban()
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Deseja excluir este projeto?')) return
    // Remove otimisticamente do kanban
    setKanbanData(prev => {
      if (!prev) return prev
      const updated = { ...prev }
      for (const col of Object.keys(updated) as (keyof KanbanData)[]) {
        const idx = updated[col].findIndex((p: Project) => p.id === id)
        if (idx !== -1) {
          updated[col] = updated[col].filter((_: Project, i: number) => i !== idx)
          break
        }
      }
      return updated
    })
    setTotalKanban(prev => Math.max(0, prev - 1))
    await fetch(`/api/projetos/${id}`, { method: 'DELETE' })
  }

  async function handleDeleteHistory(id: string) {
    if (!confirm('Deseja excluir este projeto?')) return
    setHistoryProjects(prev => prev.filter(p => p.id !== id))
    setTotalHistory(prev => Math.max(0, prev - 1))
    await fetch(`/api/projetos/${id}`, { method: 'DELETE' })
  }

  const colCounts = kanbanColumns.map(col => ({
    ...col,
    count: kanbanData?.[col.status as keyof KanbanData]?.length || 0
  }))

  return (
    <div className="space-y-4">

      {/* Abas */}
      <div className="flex items-center gap-1 bg-white border border-gray-100 rounded-2xl p-1 shadow-sm w-fit">
        <button
          onClick={() => setTab('kanban')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            tab === 'kanban' ? 'bg-red-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50'
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          Em Aberto
          <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
            tab === 'kanban' ? 'bg-white text-red-600' : 'bg-gray-100 text-gray-600'
          }`}>
            {totalKanban}
          </span>
        </button>
        <button
          onClick={() => setTab('historico')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            tab === 'historico' ? 'bg-red-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50'
          }`}
        >
          <List className="w-4 h-4" />
          Histórico
        </button>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-2xl border border-gray-100 p-3 shadow-sm flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-45">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>
        <select
          value={typeFilter}
          onChange={e => setTypeFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          <option value="">Todos os tipos</option>
          <option value="AVCB">AVCB</option>
          <option value="CLCB">CLCB</option>
          <option value="BRIGADA_INCENDIO">Brigada de Incêndio</option>
          <option value="ALVARA_FUNCIONAMENTO">Alvará</option>
          <option value="RECARGA_EXTINTOR">Recarga de Extintor</option>
          <option value="VENDA_EXTINTOR">Venda de Extintor</option>
          <option value="OUTROS">Outros</option>
        </select>
        {tab === 'historico' && (
          <select
            value={selectedMonth}
            onChange={e => setSelectedMonth(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>
        )}
        <Link
          href="/admin/projetos/novo"
          className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Novo Projeto</span>
          <span className="sm:hidden">Novo</span>
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : tab === 'kanban' ? (
        <>
          {/* ── MOBILE: uma coluna por vez ── */}
          <div className="block lg:hidden">
            <div className="flex items-center justify-between bg-white rounded-2xl border border-gray-100 p-3 shadow-sm mb-3">
              <button
                onClick={() => setMobileCol(c => Math.max(0, c - 1))}
                disabled={mobileCol === 0}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 disabled:opacity-30 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-3">
                {colCounts.map((col, i) => (
                  <button
                    key={col.status}
                    onClick={() => setMobileCol(i)}
                    className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors ${mobileCol === i ? 'bg-gray-50' : ''}`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                      <span className={`text-xs font-semibold ${mobileCol === i ? 'text-gray-900' : 'text-gray-400'}`}>
                        {col.count}
                      </span>
                    </div>
                    <span className={`text-xs ${mobileCol === i ? 'text-gray-700 font-medium' : 'text-gray-400'}`}>
                      {col.title.split(' ')[0]}
                    </span>
                  </button>
                ))}
              </div>
              <button
                onClick={() => setMobileCol(c => Math.min(kanbanColumns.length - 1, c + 1))}
                disabled={mobileCol === kanbanColumns.length - 1}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 disabled:opacity-30 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {kanbanColumns.map((col, i) => {
              if (i !== mobileCol) return null
              const projects = kanbanData?.[col.status as keyof KanbanData] || []
              return (
                <div key={col.status}>
                  <div className={`flex items-center justify-between px-3 py-2.5 rounded-xl mb-3 ${col.color}`}>
                    <span className="text-sm font-semibold">{col.title}</span>
                    <span className="text-xs font-bold bg-white bg-opacity-60 px-2 py-0.5 rounded-full">{projects.length}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {projects.length === 0 ? (
                      <div className="col-span-full border-2 border-dashed border-gray-200 rounded-xl p-6 text-center">
                        <p className="text-sm text-gray-400">Nenhum projeto nesta etapa</p>
                      </div>
                    ) : projects.map(project => (
                      <KanbanCard
                        key={project.id}
                        project={project}
                        onStatusChange={handleStatusChange}
                        onDelete={handleDelete}
                        nextStatus={col.next}
                        nextStatusLabel={col.nextLabel}
                      />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          {/* ── DESKTOP: 4 colunas lado a lado ── */}
          <div className="hidden lg:grid lg:grid-cols-4 gap-4">
            {kanbanColumns.map(col => {
              const projects = kanbanData?.[col.status as keyof KanbanData] || []
              return (
                <div key={col.status} className="flex flex-col">
                  <div className={`flex items-center justify-between px-3 py-2.5 rounded-xl mb-3 ${col.color}`}>
                    <span className="text-sm font-semibold">{col.title}</span>
                    <span className="text-xs font-bold bg-white bg-opacity-60 px-2 py-0.5 rounded-full">{projects.length}</span>
                  </div>
                  <div className="flex flex-col gap-3">
                    {projects.length === 0 ? (
                      <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center">
                        <p className="text-xs text-gray-400">Nenhum projeto</p>
                      </div>
                    ) : projects.map(project => (
                      <KanbanCard
                        key={project.id}
                        project={project}
                        onStatusChange={handleStatusChange}
                        onDelete={handleDelete}
                        nextStatus={col.next}
                        nextStatusLabel={col.nextLabel}
                      />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </>
      ) : (

        /* ── HISTÓRICO ── */
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">
              {totalHistory} projeto{totalHistory !== 1 ? 's' : ''}
            </h3>
            <p className="text-xs text-gray-400">
              {months.find(m => m.value === selectedMonth)?.label}
            </p>
          </div>

          {historyProjects.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-sm">Nenhum projeto concluído ou cancelado neste mês</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {historyProjects.map(project => (
                <div key={project.id} className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex-1 min-w-0 mr-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-gray-900 truncate">{project.name}</p>
                      <span className="text-xs text-gray-400">{project.projectNumber}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      <p className="text-xs text-gray-500">{project.customer.name}</p>
                      <span className="text-xs text-gray-300">·</span>
                      <span className="text-xs text-gray-500">{typeLabels[project.type] || project.type}</span>
                      {project.quote && (
                        <>
                          <span className="text-xs text-gray-300">·</span>
                          <Link href={`/admin/orcamentos/${project.quote.id}`} className="text-xs text-red-600 hover:underline">
                            {project.quote.quoteNumber}
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className={`hidden sm:inline text-xs px-2.5 py-1 rounded-full font-medium mr-1 ${statusColors[project.status] || 'bg-gray-100 text-gray-600'}`}>
                      {statusLabels[project.status] || project.status}
                    </span>
                    <Link href={`/admin/projetos/${project.id}`}
                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-blue-600 transition-colors">
                      <Eye className="w-4 h-4" />
                    </Link>
                    <Link href={`/admin/projetos/${project.id}/editar`}
                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-orange-600 transition-colors">
                      <Edit className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => handleDeleteHistory(project.id)}
                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-red-600 transition-colors"
                      title="Excluir"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}