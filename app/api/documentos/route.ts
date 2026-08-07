import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''
    const type = searchParams.get('type') || ''
    const status = searchParams.get('status') || ''
    const customerId = searchParams.get('customerId') || ''
    const projectId = searchParams.get('projectId') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const pageSize = parseInt(searchParams.get('pageSize') || '20')

    const where: Record<string, unknown> = {}

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { protocol: { contains: search, mode: 'insensitive' } },
        { customer: { name: { contains: search, mode: 'insensitive' } } },
      ]
    }
    if (type) where.type = type
    if (customerId) where.customerId = customerId
    if (projectId) where.projectId = projectId

    const today = new Date()
    const in30days = new Date()
    in30days.setDate(today.getDate() + 30)

    if (status === 'vencido') {
      where.expirationDate = { lt: today }
    } else if (status === 'a_vencer') {
      where.expirationDate = { gte: today, lte: in30days }
    } else if (status === 'vigente') {
      where.expirationDate = { gt: in30days }
    }

    const [data, total] = await Promise.all([
      db.document.findMany({
        where,
        orderBy: { expirationDate: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          customer: { select: { id: true, name: true, companyName: true } },
          project: { select: { id: true, name: true, projectNumber: true } },
        }
      }),
      db.document.count({ where }),
    ])

    return NextResponse.json({ data, total })
  } catch (error) {
    console.error('Erro ao listar documentos:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const body = await req.json()

const document = await db.document.create({
  data: {
    name: body.name,
    type: body.type,
    protocol: body.protocol || null,
    customerId: body.customerId,
    projectId: body.projectId || null,
    issueDate: body.issueDate ? new Date(body.issueDate) : null,
    expirationDate: body.expirationDate ? new Date(body.expirationDate) : null,
    fileUrl: null,
  },
      include: {
        customer: { select: { id: true, name: true } },
        project: { select: { id: true, name: true } },
      }
    })

    return NextResponse.json({ data: document }, { status: 201 })
  } catch (error) {
    console.error('Erro ao criar documento:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}