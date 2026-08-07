import { db } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Package, User, MapPin, CreditCard } from 'lucide-react'
import PedidoStatusForm from './pedido-status-form'

function formatBRL(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
function formatDate(d: Date) {
  return new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

const paymentLabels: Record<string, string> = {
  PIX:            'PIX',
  CARTAO_CREDITO: 'Cartão de Crédito',
  CARTAO_DEBITO:  'Cartão de Débito',
  BOLETO:         'Boleto',
  TRANSFERENCIA:  'Transferência',
  DINHEIRO:       'Dinheiro',
}

export default async function PedidoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const { id } = await params
  const order = await db.order.findUnique({
    where: { id },
    include: {
      customer: true,
      items:    true,
      transactions: { orderBy: { createdAt: 'desc' } },
    },
  })

  if (!order) notFound()

  const address = order.shippingAddress as {
    street?: string; number?: string; city?: string; state?: string; zip?: string
  } | null

  return (
    <div className="p-6 max-w-5xl mx-auto">

      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin/pedidos"
          className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-500">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">{order.orderNumber}</h1>
          <p className="text-sm text-gray-500">{formatDate(order.createdAt)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Coluna principal */}
        <div className="lg:col-span-2 space-y-5">

          {/* Itens */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2">
              <Package className="w-4 h-4 text-gray-400" />
              <span className="font-semibold text-gray-800">Itens do pedido</span>
            </div>
            <div className="divide-y divide-gray-50">
              {order.items.map(item => (
                <div key={item.id} className="flex items-center justify-between px-5 py-3 text-sm">
                  <div>
                    <p className="font-medium text-gray-800">{item.name}</p>
                    <p className="text-gray-400 text-xs">x{item.quantity} · {formatBRL(item.unitPrice)} cada</p>
                  </div>
                  <span className="font-bold text-gray-900">{formatBRL(item.totalPrice)}</span>
                </div>
              ))}
            </div>
            <div className="px-5 py-4 bg-gray-50 space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span><span>{formatBRL(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Desconto</span><span>-{formatBRL(order.discount)}</span>
                </div>
              )}
              {order.shipping > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>Frete</span><span>{formatBRL(order.shipping)}</span>
                </div>
              )}
              <div className="flex justify-between font-black text-gray-900 text-base pt-2 border-t border-gray-200">
                <span>Total</span><span className="text-red-600">{formatBRL(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Cliente */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <User className="w-4 h-4 text-gray-400" />
              <span className="font-semibold text-gray-800">Cliente</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div><p className="text-xs text-gray-400">Nome</p><p className="font-medium text-gray-800">{order.customer.name}</p></div>
              {order.customer.companyName && (
                <div><p className="text-xs text-gray-400">Empresa</p><p className="font-medium text-gray-800">{order.customer.companyName}</p></div>
              )}
              {order.customer.email && (
                <div><p className="text-xs text-gray-400">Email</p><p className="font-medium text-gray-800">{order.customer.email}</p></div>
              )}
              {order.customer.phone && (
                <div><p className="text-xs text-gray-400">Telefone</p><p className="font-medium text-gray-800">{order.customer.phone}</p></div>
              )}
            </div>
            <Link href={`/admin/clientes/${order.customerId}`}
              className="mt-4 inline-flex items-center gap-1 text-xs text-red-600 hover:underline font-medium">
              Ver perfil completo →
            </Link>
          </div>

          {/* Endereço */}
          {address?.city && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="w-4 h-4 text-gray-400" />
                <span className="font-semibold text-gray-800">Endereço de entrega</span>
              </div>
              <p className="text-sm text-gray-700">
                {[address.street, address.number].filter(Boolean).join(', ')}
                {address.city && ` — ${address.city}/${address.state}`}
                {address.zip && ` · CEP ${address.zip}`}
              </p>
            </div>
          )}

          {/* Notas */}
          {(order.notes || order.internalNotes) && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
              {order.notes && (
                <div>
                  <p className="text-xs text-gray-400 mb-1">Observações do cliente</p>
                  <p className="text-sm text-gray-700">{order.notes}</p>
                </div>
              )}
              {order.internalNotes && (
                <div>
                  <p className="text-xs text-gray-400 mb-1">Notas internas</p>
                  <p className="text-sm text-gray-700">{order.internalNotes}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar — status */}
        <div className="space-y-4">

          {/* Pagamento */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-3">
              <CreditCard className="w-4 h-4 text-gray-400" />
              <span className="font-semibold text-gray-800 text-sm">Pagamento</span>
            </div>
            <p className="text-sm text-gray-700">
              {order.paymentMethod ? paymentLabels[order.paymentMethod] || order.paymentMethod : '—'}
            </p>
            {order.paymentId && (
              <p className="text-xs text-gray-400 mt-1">ID: {order.paymentId}</p>
            )}
          </div>

          {/* Formulário de status */}
          <PedidoStatusForm
            orderId={order.id}
            currentStatus={order.status}
            currentPaymentStatus={order.paymentStatus}
            currentInternalNotes={order.internalNotes || ''}
          />
        </div>
      </div>
    </div>
  )
}