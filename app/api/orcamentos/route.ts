import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { db } from '@/lib/db'

async function generateQuoteNumber(): Promise<string> {
  const count = await db.quote.count()
  const year = new Date().getFullYear()
  return `ORC-${year}-${String(count + 1).padStart(4, '0')}`
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''
    const customerId = searchParams.get('customerId') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const pageSize = parseInt(searchParams.get('pageSize') || '20')

    const where: Record<string, unknown> = {}

    if (search) {
      where.OR = [
        { quoteNumber: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { customer: { name: { contains: search, mode: 'insensitive' } } },
      ]
    }

    if (status) where.status = status
    if (customerId) where.customerId = customerId

    const [quotes, total] = await Promise.all([
      db.quote.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          customer: { select: { id: true, name: true, companyName: true, phone: true } },
          items: true,
          handledBy: { select: { id: true, name: true } },
          _count: { select: { projects: true } }
        }
      }),
      db.quote.count({ where })
    ])

    return NextResponse.json({ data: quotes, total, page, pageSize, totalPages: Math.ceil(total / pageSize) })
  } catch (error) {
    console.error('Erro ao listar orçamentos:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const body = await req.json()
    const { items, ...quoteData } = body

    const quoteNumber = await generateQuoteNumber()

    const quote = await db.quote.create({
      data: {
        ...quoteData,
        quoteNumber,
        handledById: session.user.id,
        items: items?.length ? {
          create: items.map((item: {
            serviceId?: string
            name: string
            quantity: number
            unitPrice?: string | number
            notes?: string
          }) => ({
            serviceId: item.serviceId || null,
            name: item.name,
            quantity: Number(item.quantity) || 1,
            unitPrice: item.unitPrice ? parseFloat(String(item.unitPrice)) : null,
            notes: item.notes || null,
          }))
        } : undefined
      },
      include: {
        customer: { select: { id: true, name: true } },
        items: true,
      }
    })

    return NextResponse.json({ data: quote }, { status: 201 })
  } catch (error) {
    console.error('Erro ao criar orçamento:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}