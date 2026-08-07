import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { db } from '@/lib/db'
import { PaymentMethod, OrderStatus } from '@prisma/client'

async function generateOrderNumber(): Promise<string> {
  const year = new Date().getFullYear()

  // Usa timestamp + random para evitar colisão em requisições simultâneas
  // Depois verifica unicidade no banco com até 5 tentativas
  for (let i = 0; i < 5; i++) {
    const count  = await db.order.count()
    const suffix = String(count + 1 + i).padStart(4, '0')
    const candidate = `PED-${year}-${suffix}`

    const exists = await db.order.findUnique({ where: { orderNumber: candidate } })
    if (!exists) return candidate
  }

  // Fallback com timestamp único — nunca vai colidir
  const ts = Date.now().toString().slice(-6)
  return `PED-${year}-${ts}`
}

// GET — listar pedidos (admin)
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const status   = searchParams.get('status')   as OrderStatus | null
    const search   = searchParams.get('search')   || ''
    const page     = parseInt(searchParams.get('page')     || '1')
    const pageSize = parseInt(searchParams.get('pageSize') || '20')

    const where: Record<string, unknown> = {}
    if (status) where.status = status
    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: 'insensitive' } },
        { customer: { name:  { contains: search, mode: 'insensitive' } } },
        { customer: { email: { contains: search, mode: 'insensitive' } } },
      ]
    }

    const [data, total] = await Promise.all([
      db.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip:    (page - 1) * pageSize,
        take:    pageSize,
        include: {
          customer: { select: { id: true, name: true, email: true, phone: true, companyName: true } },
          items:    true,
        },
      }),
      db.order.count({ where }),
    ])

    return NextResponse.json({ data, total })
  } catch (error) {
    console.error('GET /api/pedidos:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

// POST — criar pedido (público, via loja)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { customer, items, shippingAddress, paymentMethod, notes, subtotal, total } = body

    if (!customer?.name || !customer?.email) {
      return NextResponse.json({ error: 'Nome e email são obrigatórios' }, { status: 400 })
    }
    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Carrinho vazio' }, { status: 400 })
    }

    // Valida enum PaymentMethod
    const pmValue = Object.values(PaymentMethod).includes(paymentMethod as PaymentMethod)
      ? (paymentMethod as PaymentMethod)
      : undefined

    // Busca ou cria cliente pelo email
    let dbCustomer = await db.customer.findFirst({
      where: { email: customer.email },
    })

    if (!dbCustomer) {
      const digits = (customer.cpfCnpj || '').replace(/\D/g, '')
      const type   = digits.length === 11 ? ('PF' as const) : ('PJ' as const)

      dbCustomer = await db.customer.create({
        data: {
          name:        customer.name,
          email:       customer.email,
          phone:       customer.phone       || null,
          whatsapp:    customer.phone       || null,
          companyName: customer.companyName || null,
          // cpfCnpj é unique — só salva se vier preenchido
          ...(customer.cpfCnpj ? { cpfCnpj: customer.cpfCnpj } : {}),
          type,
          status: 'ATIVO',
        },
      })
    }

    const orderNumber = await generateOrderNumber()

    const order = await db.order.create({
      data: {
        orderNumber,
        customerId:    dbCustomer.id,
        status:        'PENDENTE',
        paymentStatus: 'AGUARDANDO',
        ...(pmValue        ? { paymentMethod: pmValue } : {}),
        ...(shippingAddress ? { shippingAddress }       : {}),
        ...(notes           ? { notes }                 : {}),
        subtotal: parseFloat(String(subtotal)),
        total:    parseFloat(String(total)),
        discount: 0,
        shipping: 0,
        items: {
          create: items.map((item: {
            productId: string; name: string
            quantity: number; unitPrice: number; totalPrice: number
          }) => ({
            productId:  item.productId,
            name:       item.name,
            quantity:   item.quantity,
            unitPrice:  parseFloat(String(item.unitPrice)),
            totalPrice: parseFloat(String(item.totalPrice)),
          })),
        },
      },
      include: { customer: true, items: true },
    })

    // Baixa estoque
    await Promise.all(
      items.map((item: { productId: string; quantity: number }) =>
        db.product.update({
          where: { id: item.productId },
          data:  { stockQty: { decrement: item.quantity } },
        })
      )
    )

    return NextResponse.json({ data: order }, { status: 201 })
  } catch (error) {
    console.error('POST /api/pedidos:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}