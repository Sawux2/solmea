import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle, Package, Clock, MapPin } from 'lucide-react'

function formatBRL(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

const paymentLabels: Record<string, string> = {
  PIX:            '💠 PIX',
  CARTAO_CREDITO: '💳 Cartão de Crédito',
  CARTAO_DEBITO:  '💳 Cartão de Débito',
  BOLETO:         '📄 Boleto',
  TRANSFERENCIA:  '🏦 Transferência',
  DINHEIRO:       '💵 Dinheiro',
}

export default async function PedidoConfirmacaoPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>
}) {
  const { orderNumber } = await params

  const order = await db.order.findUnique({
    where:   { orderNumber },
    include: {
      customer: { select: { name: true, email: true, phone: true } },
      items:    true,
    },
  })

  if (!order) notFound()

  const address = order.shippingAddress as {
    street?: string; number?: string; city?: string; state?: string; zip?: string
  } | null

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">

      {/* Ícone de sucesso */}
      <div className="text-center mb-8">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-12 h-12 text-green-500" />
        </div>
        <h1 className="text-2xl font-black text-gray-900 mb-1">Pedido confirmado! 🎉</h1>
        <p className="text-gray-500">Obrigado, <strong>{order.customer.name}</strong>! Seu pedido foi recebido.</p>
        <div className="mt-3 inline-flex items-center gap-2 bg-gray-100 px-4 py-1.5 rounded-full">
          <span className="text-sm font-bold text-gray-700">{order.orderNumber}</span>
        </div>
      </div>

      {/* Detalhes do pedido */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-4">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2">
          <Package className="w-4 h-4 text-gray-400" />
          <span className="font-semibold text-gray-800 text-sm">Itens do pedido</span>
        </div>
        <div className="divide-y divide-gray-50">
          {order.items.map(item => (
            <div key={item.id} className="flex items-center justify-between px-5 py-3 text-sm">
              <div>
                <span className="font-medium text-gray-800">{item.name}</span>
                <span className="text-gray-400 ml-2">x{item.quantity}</span>
              </div>
              <span className="font-bold text-gray-800">{formatBRL(item.totalPrice)}</span>
            </div>
          ))}
        </div>
        <div className="px-5 py-4 bg-gray-50 flex items-center justify-between">
          <span className="font-bold text-gray-900">Total</span>
          <span className="text-xl font-black text-red-600">{formatBRL(order.total)}</span>
        </div>
      </div>

      {/* Info do pedido */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-gray-400" />
            <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Pagamento</span>
          </div>
          <p className="font-medium text-gray-800">
            {order.paymentMethod ? paymentLabels[order.paymentMethod] || order.paymentMethod : '—'}
          </p>
          <span className={`inline-flex mt-2 text-xs font-medium px-2 py-0.5 rounded-full ${
            order.paymentStatus === 'PAGO' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
          }`}>
            {order.paymentStatus === 'PAGO' ? 'Pago' : 'Aguardando pagamento'}
          </span>
        </div>

        {address?.city && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="w-4 h-4 text-gray-400" />
              <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Entrega</span>
            </div>
            <p className="text-sm text-gray-700">
              {[address.street, address.number, address.city, address.state].filter(Boolean).join(', ')}
            </p>
          </div>
        )}
      </div>

      {/* PIX instruções */}
      {order.paymentMethod === 'PIX' && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-6 text-sm text-blue-800">
          <p className="font-semibold mb-1">💠 Como pagar via PIX</p>
          <p>Nossa equipe entrará em contato em breve com a chave PIX e instruções de pagamento. Após confirmação, seu pedido será processado.</p>
        </div>
      )}

      {order.paymentMethod === 'BOLETO' && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 mb-6 text-sm text-yellow-800">
          <p className="font-semibold mb-1">📄 Boleto em processamento</p>
          <p>O boleto será enviado para <strong>{order.customer.email}</strong> em até 1 hora.</p>
        </div>
      )}

      {/* Ações */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Link href="/loja"
          className="flex-1 text-center py-3 rounded-xl border-2 border-gray-200 text-gray-700 font-medium hover:border-gray-300 transition-colors text-sm">
          Continuar comprando
        </Link>
        <a href={`https://wa.me/55?text=${encodeURIComponent(`Olá! Fiz um pedido ${order.orderNumber} e gostaria de mais informações.`)}`}
          target="_blank" rel="noopener noreferrer"
          className="flex-1 text-center py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-medium transition-colors text-sm">
          💬 Falar com a equipe
        </a>
      </div>

      <p className="text-center text-xs text-gray-400 mt-6">
        Guarde o número do seu pedido: <strong>{order.orderNumber}</strong>
      </p>
    </div>
  )
}