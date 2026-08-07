import { db } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ShoppingBag, ChevronRight } from 'lucide-react'

function formatBRL(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function formatDate(d: Date) {
  return new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

const statusConfig: Record<string, { label: string; color: string }> = {
  PENDENTE:      { label: 'Pendente',      color: 'bg-yellow-100 text-yellow-700' },
  CONFIRMADO:    { label: 'Confirmado',    color: 'bg-blue-100 text-blue-700' },
  EM_SEPARACAO:  { label: 'Em Separação',  color: 'bg-purple-100 text-purple-700' },
  ENVIADO:       { label: 'Enviado',       color: 'bg-indigo-100 text-indigo-700' },
  ENTREGUE:      { label: 'Entregue',      color: 'bg-green-100 text-green-700' },
  CANCELADO:     { label: 'Cancelado',     color: 'bg-red-100 text-red-700' },
  REEMBOLSADO:   { label: 'Reembolsado',   color: 'bg-gray-100 text-gray-700' },
}

const paymentStatusConfig: Record<string, { label: string; color: string }> = {
  AGUARDANDO:  { label: 'Aguardando',  color: 'bg-yellow-50 text-yellow-600' },
  PAGO:        { label: 'Pago',        color: 'bg-green-50 text-green-600' },
  FALHOU:      { label: 'Falhou',      color: 'bg-red-50 text-red-600' },
  REEMBOLSADO: { label: 'Reembolsado', color: 'bg-gray-50 text-gray-600' },
  CANCELADO:   { label: 'Cancelado',   color: 'bg-gray-50 text-gray-500' },
}

export default async function PedidosAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string; page?: string }>
}) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const { status = '', search = '', page = '1' } = await searchParams
  const pageNum  = parseInt(page)
  const pageSize = 20

  const where: Record<string, unknown> = {}
  if (status) where.status = status
  if (search) {
    where.OR = [
      { orderNumber: { contains: search, mode: 'insensitive' } },
      { customer:    { name:  { contains: search, mode: 'insensitive' } } },
      { customer:    { email: { contains: search, mode: 'insensitive' } } },
    ]
  }

  const [orders, total, kpis] = await Promise.all([
    db.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip:    (pageNum - 1) * pageSize,
      take:    pageSize,
      include: {
        customer: { select: { id: true, name: true, email: true, companyName: true } },
        items:    { select: { id: true, name: true, quantity: true } },
      },
    }),
    db.order.count({ where }),
    Promise.all([
      db.order.count(),
      db.order.count({ where: { status: 'PENDENTE' } }),
      db.order.count({ where: { paymentStatus: 'PAGO' } }),
      db.order.aggregate({ _sum: { total: true }, where: { paymentStatus: 'PAGO' } }),
    ]).then(([all, pendentes, pagos, receita]) => ({ all, pendentes, pagos, receita: receita._sum.total || 0 })),
  ])

  const totalPages = Math.ceil(total / pageSize)

  const statusOptions = [
    { value: '', label: 'Todos os status' },
    { value: 'PENDENTE',     label: 'Pendente' },
    { value: 'CONFIRMADO',   label: 'Confirmado' },
    { value: 'EM_SEPARACAO', label: 'Em Separação' },
    { value: 'ENVIADO',      label: 'Enviado' },
    { value: 'ENTREGUE',     label: 'Entregue' },
    { value: 'CANCELADO',    label: 'Cancelado' },
  ]

  return (
    <div className="p-6 max-w-7xl mx-auto">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-red-600" />
            Pedidos
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">{total} pedido{total !== 1 ? 's' : ''} encontrado{total !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total de Pedidos',   value: kpis.all,                      color: 'text-gray-900' },
          { label: 'Pendentes',          value: kpis.pendentes,                 color: 'text-yellow-600' },
          { label: 'Pagos',              value: kpis.pagos,                     color: 'text-green-600' },
          { label: 'Receita Confirmada', value: formatBRL(kpis.receita),        color: 'text-red-600' },
        ].map(k => (
          <div key={k.label} className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
            <p className="text-xs text-gray-500 mb-1">{k.label}</p>
            <p className={`text-xl font-black ${k.color}`}>{k.value}</p>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <form method="GET" className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          name="search"
          defaultValue={search}
          placeholder="Buscar por número, cliente ou email..."
          className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
        />
        <select
          name="status"
          defaultValue={status}
          className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 bg-white">
          {statusOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <button type="submit"
          className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-xl transition-colors">
          Filtrar
        </button>
      </form>

      {/* Tabela */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {orders.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>Nenhum pedido encontrado</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Pedido', 'Cliente', 'Itens', 'Total', 'Status', 'Pagamento', 'Data', ''].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.map(order => {
                  const s  = statusConfig[order.status]        || { label: order.status, color: 'bg-gray-100 text-gray-600' }
                  const ps = paymentStatusConfig[order.paymentStatus] || { label: order.paymentStatus, color: 'bg-gray-50 text-gray-500' }
                  return (
                    <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs font-medium text-gray-800">
                        {order.orderNumber}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900 truncate max-w-32">{order.customer.name}</p>
                        {order.customer.companyName && (
                          <p className="text-xs text-gray-400 truncate max-w-32">{order.customer.companyName}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-500">
                        {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                      </td>
                      <td className="px-4 py-3 font-bold text-red-600">
                        {formatBRL(order.total)}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${s.color}`}>{s.label}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${ps.color}`}>{ps.label}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/admin/pedidos/${order.id}`}
                          className="flex items-center gap-1 text-red-600 hover:text-red-700 font-medium text-xs">
                          Ver <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Paginação */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <Link key={p}
              href={`?page=${p}${status ? `&status=${status}` : ''}${search ? `&search=${search}` : ''}`}
              className={`w-9 h-9 flex items-center justify-center rounded-xl text-sm font-medium transition-colors ${
                p === pageNum
                  ? 'bg-red-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-red-300'
              }`}>
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}