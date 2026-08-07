import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { db } from '@/lib/db'

async function generateProjectNumber(): Promise<string> {
  const count = await db.project.count()
  const year = new Date().getFullYear()
  return `PRJ-${year}-${String(count + 1).padStart(4, '0')}`
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''
    const type = searchParams.get('type') || ''
    const view = searchParams.get('view') || 'kanban'
    const statusGroup = searchParams.get('statusGroup') || ''
    const month = searchParams.get('month') || ''
    const year = searchParams.get('year') || ''

    const where: Record<string, unknown> = {}

    if (search) {
      where.OR = [
        { projectNumber: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
        { customer: { name: { contains: search, mode: 'insensitive' } } },
      ]
    }
    if (type) where.type = type

    // Kanban → somente ativos
    if (view === 'kanban') {
      where.status = { in: ['BACKLOG', 'EM_ANDAMENTO', 'AGUARDANDO_CLIENTE', 'EM_REVISAO'] }
    }

    // Histórico → concluídos + cancelados, filtrado por mês
    if (statusGroup === 'historico') {
      where.status = { in: ['CONCLUIDO', 'CANCELADO'] }

      if (month && year) {
        const startDate = new Date(parseInt(year), parseInt(month) - 1, 1)
        const endDate = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59)
        where.updatedAt = { gte: startDate, lte: endDate }
      }
    }

    const projects = await db.project.findMany({
      where,
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      include: {
        customer: { select: { id: true, name: true, companyName: true } },
        responsible: { select: { id: true, name: true } },
        quote: { select: { id: true, quoteNumber: true } },
        _count: { select: { documents: true, appointments: true } }
      }
    })

    // Kanban → agrupa por status
    if (view === 'kanban') {
      const columns: Record<string, unknown[]> = {
        BACKLOG: [],
        EM_ANDAMENTO: [],
        AGUARDANDO_CLIENTE: [],
        EM_REVISAO: [],
      }
      projects.forEach(p => {
        if (columns[p.status]) columns[p.status].push(p)
      })
      return NextResponse.json({ data: columns, total: projects.length })
    }

    return NextResponse.json({ data: projects, total: projects.length })
  } catch (error) {
    console.error('Erro ao listar projetos:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const body = await req.json()
    const projectNumber = await generateProjectNumber()

    const project = await db.project.create({
      data: {
        ...body,
        projectNumber,
        responsibleId: body.responsibleId || session.user.id,
        startDate: body.startDate ? new Date(body.startDate) : null,
        endDate: body.endDate ? new Date(body.endDate) : null,
        deadline: body.deadline ? new Date(body.deadline) : null,
      },
      include: {
        customer: { select: { id: true, name: true } },
        responsible: { select: { id: true, name: true } },
      }
    })

    return NextResponse.json({ data: project }, { status: 201 })
  } catch (error) {
    console.error('Erro ao criar projeto:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}