'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Users, FileText, FolderOpen, DollarSign,
  TrendingUp, TrendingDown, AlertTriangle, Plus
} from 'lucide-react'

interface KPIs {
  totalCustomers: number
  newCustomersThisMonth: number
  customerGrowth: number
  totalQuotes: number
  quotesThisMonth: number
  activeProjects: number
  revenueThisMonth: number
  revenueGrowth: number
}

interface QuoteStatus { status: string; count: number }
interface ProjectStatus { status: string; count: number }
interface ExpiringDoc {
  id: string
  name: string
  type: string
  expirationDate: string
  customer: { id: string; name: string }
}
interface RecentQuote {
  id: string
  quoteNumber: string
  status: string
  estimatedValue: number | null
  createdAt: string
  customer: { id: string; name: string; companyName: string | null }
}
interface RecentCustomer {
  id: string
  name: string
  companyName: string | null
  status: string
  createdAt: string
}
interface MonthlyRevenue { month: string; value: number }

interface DashboardData {
  kpis: KPIs
  quotesByStatus: QuoteStatus[]
  projectsByStatus: ProjectStatus[]
  expiringDocuments: ExpiringDoc[]
  recentQuotes: RecentQuote[]
  recentCustomers: RecentCustomer[]
  monthlyRevenue: MonthlyRevenue[]
}

const quoteStatusLabel: Record<string, string> = {
  NOVO: 'Novos', EM_ANALISE: 'Em análise', ENVIADO: 'Enviados',
  APROVADO: 'Aprovados', RECUSADO: 'Recusados', EXPIRADO: 'Expirados'
}

const quoteStatusColor: Record<string, string> = {
  NOVO: 'bg-blue-500', EM_ANALISE: 'bg-yellow-500', ENVIADO: 'bg-purple-500',
  APROVADO: 'bg-green-500', RECUSADO: 'bg-red-500', EXPIRADO: 'bg-gray-400'
}

const projectStatusLabel: Record<string, string> = {
  BACKLOG: 'Backlog', EM_ANDAMENTO: 'Em andamento',
  AGUARDANDO_CLIENTE: 'Aguard. cliente', EM_REVISAO: 'Em revisão',
  CONCLUIDO: 'Concluídos', CANCELADO: 'Cancelados'
}

function GrowthBadge({ value }: { value: number }) {
  const isPositive = value >= 0
  return (
    <span className={`flex items-center gap-0.5 text-xs font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
      {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
      {Math.abs(value)}% vs mês anterior
    </span>
  )
}

function KpiCard({
  title, value, subtitle, icon: Icon, color, growth, href
}: {
  title: string
  value: string
  subtitle?: string
  icon: React.ElementType
  color: string
  growth?: number
  href?: string
}) {
  const content = (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        {growth !== undefined && <GrowthBadge value={growth} />}
      </div>
      <p className="text-2xl font-bold text-gray-900 mb-1">{value}</p>
      <p className="text-sm font-medium text-gray-700">{title}</p>
      {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
    </div>
  )

  return href ? <Link href={href}>{content}</Link> : content
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  // useState com inicializador lazy — calculado uma vez, nunca muda
  const [todayLabel] = useState(() =>
    new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  )
  const [nowTimestamp] = useState(() => new Date().getTime())

  useEffect(() => {
    fetch('/api/dashboard')
      .then(r => r.json())
      .then(d => { setData(d.data); setLoading(false) })
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!data) return null

  const { kpis, quotesByStatus, projectsByStatus, expiringDocuments, recentQuotes, recentCustomers, monthlyRevenue } = data

  const maxRevenue = Math.max(...monthlyRevenue.map(m => m.value), 1)

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">{todayLabel}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/clientes/novo"
            className="flex items-center gap-2 px-3 py-2 border border-gray-200 text-sm text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
            <Plus className="w-4 h-4" /> Cliente
          </Link>
          <Link href="/admin/orcamentos/novo"
            className="flex items-center gap-2 px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors">
            <Plus className="w-4 h-4" /> Orçamento
          </Link>
        </div>
      </div>

      {/* KPIs principais */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Clientes"
          value={kpis.totalCustomers.toString()}
          subtitle={`+${kpis.newCustomersThisMonth} este mês`}
          icon={Users}
          color="bg-blue-500"
          growth={kpis.customerGrowth}
          href="/admin/clientes"
        />
        <KpiCard
          title="Orçamentos"
          value={kpis.totalQuotes.toString()}
          subtitle={`+${kpis.quotesThisMonth} este mês`}
          icon={FileText}
          color="bg-purple-500"
          href="/admin/orcamentos"
        />
        <KpiCard
          title="Projetos Ativos"
          value={kpis.activeProjects.toString()}
          subtitle="Em andamento"
          icon={FolderOpen}
          color="bg-orange-500"
          href="/admin/projetos"
        />
        <KpiCard
          title="Receita do Mês"
          value={`R$ ${kpis.revenueThisMonth.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          subtitle="Transações de receita"
          icon={DollarSign}
          color="bg-green-500"
          growth={kpis.revenueGrowth}
        />
      </div>

      {/* Gráfico de receita + Orçamentos por status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Gráfico de receita mensal */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-5">Receita — Últimos 6 meses</h3>
          {monthlyRevenue.every(m => m.value === 0) ? (
            <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
              Nenhuma receita registrada ainda
            </div>
          ) : (
            <div className="flex items-end gap-3 h-40">
              {monthlyRevenue.map((month, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <p className="text-xs text-gray-500 font-medium">
                    {month.value > 0 ? `R$${(month.value / 1000).toFixed(1)}k` : ''}
                  </p>
                  <div className="w-full rounded-t-lg bg-red-100 relative overflow-hidden"
                    style={{ height: '100px' }}>
                    <div
                      className="absolute bottom-0 w-full bg-red-600 rounded-t-lg transition-all duration-500"
                      style={{ height: `${(month.value / maxRevenue) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-400">{month.month}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Orçamentos por status */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-semibold text-gray-800">Orçamentos por Status</h3>
            <Link href="/admin/orcamentos" className="text-xs text-red-600 hover:underline">Ver todos →</Link>
          </div>
          {quotesByStatus.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
              Nenhum orçamento ainda
            </div>
          ) : (
            <div className="space-y-3">
              {quotesByStatus.map(q => {
                const total = quotesByStatus.reduce((s, i) => s + i.count, 0)
                const pct = Math.round((q.count / total) * 100)
                return (
                  <div key={q.status}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-gray-600">{quoteStatusLabel[q.status] || q.status}</span>
                      <span className="font-medium text-gray-900">{q.count} ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${quoteStatusColor[q.status] || 'bg-gray-400'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Alertas + Projetos por status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Documentos vencendo */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-500" />
              <h3 className="font-semibold text-gray-800">Documentos Vencendo</h3>
            </div>
            <span className="text-xs text-gray-400">próximos 30 dias</span>
          </div>
          {expiringDocuments.length === 0 ? (
            <div className="flex items-center justify-center h-24 text-gray-400 text-sm">
              ✅ Nenhum documento vencendo
            </div>
          ) : (
            <div className="space-y-3">
              {expiringDocuments.map(doc => {
                // Calcula dias restantes usando o ref (sem chamar Date.now() durante render)
                const daysLeft = Math.ceil(
                  (new Date(doc.expirationDate).getTime() - nowTimestamp) / (1000 * 60 * 60 * 24)
                )
                return (
                  <Link key={doc.id} href={`/admin/clientes/${doc.customer.id}`}
                    className="flex items-center justify-between p-3 rounded-xl bg-orange-50 hover:bg-orange-100 transition-colors">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{doc.name}</p>
                      <p className="text-xs text-gray-500">{doc.customer.name}</p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                      daysLeft <= 7 ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                    }`}>
                      {daysLeft}d
                    </span>
                  </Link>
                )
              })}
            </div>
          )}
        </div>

        {/* Projetos por status */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Projetos por Status</h3>
            <Link href="/admin/projetos" className="text-xs text-red-600 hover:underline">Ver todos →</Link>
          </div>
          {projectsByStatus.length === 0 ? (
            <div className="flex items-center justify-center h-24 text-gray-400 text-sm">
              Nenhum projeto ainda
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {projectsByStatus.map(p => (
                <div key={p.status} className="bg-gray-50 rounded-xl p-3">
                  <p className="text-2xl font-bold text-gray-900">{p.count}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{projectStatusLabel[p.status] || p.status}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Últimos registros */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Últimos orçamentos */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Últimos Orçamentos</h3>
            <Link href="/admin/orcamentos" className="text-xs text-red-600 hover:underline">Ver todos →</Link>
          </div>
          <div className="space-y-3">
            {recentQuotes.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">Nenhum orçamento ainda</p>
            ) : recentQuotes.map(quote => (
              <Link key={quote.id} href={`/admin/orcamentos/${quote.id}`}
                className="flex items-center justify-between hover:bg-gray-50 p-2 rounded-xl transition-colors">
                <div>
                  <p className="text-sm font-medium text-gray-800">{quote.quoteNumber}</p>
                  <p className="text-xs text-gray-400">{quote.customer.name}</p>
                </div>
                <div className="text-right">
                  {quote.estimatedValue && (
                    <p className="text-sm font-semibold text-gray-900">
                      R$ {quote.estimatedValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  )}
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    quote.status === 'APROVADO' ? 'bg-green-100 text-green-700' :
                    quote.status === 'NOVO' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {quoteStatusLabel[quote.status] || quote.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Últimos clientes */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Últimos Clientes</h3>
            <Link href="/admin/clientes" className="text-xs text-red-600 hover:underline">Ver todos →</Link>
          </div>
          <div className="space-y-3">
            {recentCustomers.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">Nenhum cliente ainda</p>
            ) : recentCustomers.map(customer => (
              <Link key={customer.id} href={`/admin/clientes/${customer.id}`}
                className="flex items-center justify-between hover:bg-gray-50 p-2 rounded-xl transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600 text-sm font-bold">
                    {customer.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{customer.name}</p>
                    {customer.companyName && (
                      <p className="text-xs text-gray-400">{customer.companyName}</p>
                    )}
                  </div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  customer.status === 'ATIVO' ? 'bg-green-100 text-green-700' :
                  customer.status === 'PROSPECTO' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  {customer.status}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

    </div>
  )
}