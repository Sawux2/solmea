// app/api/clientes/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { db } from '@/lib/db'

// GET — Listar clientes com busca e filtro
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''
    const type = searchParams.get('type') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const pageSize = parseInt(searchParams.get('pageSize') || '20')

    const where: Record<string, unknown> = {}

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
        { cpfCnpj: { contains: search } },
        { companyName: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (status) where.status = status
    if (type) where.type = type

    const [customers, total] = await Promise.all([
      db.customer.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          _count: {
            select: { orders: true, quotes: true, projects: true }
          }
        }
      }),
      db.customer.count({ where })
    ])

    return NextResponse.json({
      data: customers,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize)
    })
  } catch (error) {
    console.error('Erro ao listar clientes:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

// POST — Criar cliente
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const body = await req.json()

    // Verifica CPF/CNPJ duplicado
    if (body.cpfCnpj) {
      const existing = await db.customer.findUnique({
        where: { cpfCnpj: body.cpfCnpj }
      })
      if (existing) {
        return NextResponse.json(
          { error: 'CPF/CNPJ já cadastrado' },
          { status: 400 }
        )
      }
    }

    const customer = await db.customer.create({
      data: {
        ...body,
        createdById: session.user.id,
      }
    })

    return NextResponse.json({ data: customer }, { status: 201 })
  } catch (error) {
    console.error('Erro ao criar cliente:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}