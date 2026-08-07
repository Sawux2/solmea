import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const customerId = searchParams.get('customerId') || ''
    const projectId  = searchParams.get('projectId')  || ''
    const status     = searchParams.get('status')     || ''
    const type       = searchParams.get('type')       || ''
    const month      = searchParams.get('month')      || ''
    const year       = searchParams.get('year')       || ''

    const where: Record<string, unknown> = {}

    if (customerId) where.customerId = customerId
    if (projectId)  where.projectId  = projectId
    if (status)     where.status     = status
    if (type)       where.type       = type

    if (month && year) {
      const start = new Date(parseInt(year), parseInt(month) - 1, 1)
      const end   = new Date(parseInt(year), parseInt(month), 1)
      where.scheduledAt = { gte: start, lt: end }
    }

    const appointments = await db.appointment.findMany({
      where,
      orderBy: { scheduledAt: 'asc' },
      include: {
        customer:    { select: { id: true, name: true, companyName: true } },
        project:     { select: { id: true, name: true, projectNumber: true } },
        responsible: { select: { id: true, name: true } },
      }
    })

    return NextResponse.json({ data: appointments, total: appointments.length })
  } catch (error) {
    console.error('Erro ao listar agendamentos:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const body = await req.json()

    const appointment = await db.appointment.create({
      data: {
        customerId:      body.customerId,
        projectId:       body.projectId       || null,
        responsibleId:   body.responsibleId   || null,
        type:            body.type,
        status:          body.status          || 'AGENDADO',
        scheduledAt:     new Date(body.scheduledAt),
        durationMinutes: body.durationMinutes ? parseInt(body.durationMinutes) : 60,
        address:         body.address         || null,
        notes:           body.notes           || null,
      },
      include: {
        customer:    { select: { id: true, name: true, companyName: true } },
        project:     { select: { id: true, name: true, projectNumber: true } },
        responsible: { select: { id: true, name: true } },
      }
    })

    return NextResponse.json({ data: appointment }, { status: 201 })
  } catch (error) {
    console.error('Erro ao criar agendamento:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}