import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const type     = searchParams.get('type')     || ''
    const category = searchParams.get('category') || ''
    const month    = searchParams.get('month')    || ''
    const year     = searchParams.get('year')     || ''
    const search   = searchParams.get('search')   || ''
    const page     = parseInt(searchParams.get('page')     || '1')
    const pageSize = parseInt(searchParams.get('pageSize') || '20')

    const where: Record<string, unknown> = {}

    if (type)     where.type     = type
    if (category) where.category = category
    if (search)   where.description = { contains: search, mode: 'insensitive' }

    if (month && year) {
      const start = new Date(parseInt(year), parseInt(month) - 1, 1)
      const end   = new Date(parseInt(year), parseInt(month), 1)
      where.date  = { gte: start, lt: end }
    }

    const [data, total] = await Promise.all([
      db.transaction.findMany({
        where,
        orderBy: { date: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          order:     { select: { id: true, orderNumber: true } },
          createdBy: { select: { id: true, name: true } },
        }
      }),
      db.transaction.count({ where }),
    ])

    // Totais do período
    const [totalReceitas, totalDespesas] = await Promise.all([
      db.transaction.aggregate({
        where: { ...where, type: 'RECEITA' },
        _sum: { amount: true },
      }),
      db.transaction.aggregate({
        where: { ...where, type: 'DESPESA' },
        _sum: { amount: true },
      }),
    ])

    return NextResponse.json({
      data,
      total,
      resumo: {
        receitas: totalReceitas._sum.amount || 0,
        despesas: totalDespesas._sum.amount || 0,
        saldo: (totalReceitas._sum.amount || 0) - (totalDespesas._sum.amount || 0),
      }
    })
  } catch (error) {
    console.error('Erro ao listar transações:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const body = await req.json()

    const transaction = await db.transaction.create({
      data: {
        type:          body.type,
        amount:        parseFloat(body.amount),
        description:   body.description,
        paymentMethod: body.paymentMethod || null,
        date:          new Date(body.date),
        category:      body.category      || null,
        orderId:       body.orderId       || null,
        createdById:   session.user?.id   || null,
      }
    })

    return NextResponse.json({ data: transaction }, { status: 201 })
  } catch (error) {
    console.error('Erro ao criar transação:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
