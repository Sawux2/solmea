import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { db } from '@/lib/db'
import { OrderStatus, PaymentStatus } from '@prisma/client'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { id } = await params

    const order = await db.order.findUnique({
      where: { id },
      include: {
        customer:     true,
        items:        true,
        transactions: true,
      },
    })

    if (!order) return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 })
    return NextResponse.json({ data: order })
  } catch (error) {
    console.error('GET /api/pedidos/[id]:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { id } = await params
    const body   = await req.json()
    const { status, paymentStatus, internalNotes } = body

    const validStatus  = Object.values(OrderStatus)
    const validPayment = Object.values(PaymentStatus)

    const data: Record<string, unknown> = {}
    if (status        && validStatus.includes(status))         data.status        = status
    if (paymentStatus && validPayment.includes(paymentStatus)) data.paymentStatus = paymentStatus
    if (internalNotes !== undefined)                           data.internalNotes = internalNotes

    // Busca o pedido atual para comparar o status anterior
    const orderBefore = await db.order.findUnique({
      where:  { id },
      select: { paymentStatus: true, orderNumber: true, total: true, paymentMethod: true },
    })

    const order = await db.order.update({ where: { id }, data })

    // ── Integração Financeiro ──
    // Se o pagamento foi confirmado agora (mudou para PAGO),
    // cria automaticamente uma Receita no financeiro
    if (
      paymentStatus === 'PAGO' &&
      orderBefore?.paymentStatus !== 'PAGO'
    ) {
      // Verifica se já existe uma transação para este pedido (evita duplicata)
      const jaExiste = await db.transaction.findFirst({
        where: { orderId: id },
      })

      if (!jaExiste) {
        await db.transaction.create({
          data: {
            type:          'RECEITA',
            amount:        order.total,
            description:   `Venda Loja — Pedido ${order.orderNumber}`,
            paymentMethod: order.paymentMethod ?? undefined,
            orderId:       order.id,
            date:          new Date(),
            category:      'Venda Loja',
          },
        })
      }
    }

    return NextResponse.json({ data: order })
  } catch (error) {
    console.error('PATCH /api/pedidos/[id]:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { id } = await params
    // Cascade deleta os OrderItems automaticamente (onDelete: Cascade no schema)
    await db.order.delete({ where: { id } })
    return NextResponse.json({ message: 'Pedido excluído' })
  } catch (error) {
    console.error('DELETE /api/pedidos/[id]:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}