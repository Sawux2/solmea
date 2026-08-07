import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { db } from '@/lib/db'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { id } = await params
    const appointment = await db.appointment.findUnique({
      where: { id },
      include: {
        customer:    { select: { id: true, name: true, companyName: true } },
        project:     { select: { id: true, name: true, projectNumber: true } },
        responsible: { select: { id: true, name: true } },
      }
    })

    if (!appointment) return NextResponse.json({ error: 'Agendamento não encontrado' }, { status: 404 })
    return NextResponse.json({ data: appointment })
  } catch {
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { id } = await params
    const body = await req.json()

    const appointment = await db.appointment.update({
      where: { id },
      data: {
        customerId:      body.customerId,
        projectId:       body.projectId       || null,
        responsibleId:   body.responsibleId   || null,
        type:            body.type,
        status:          body.status,
        scheduledAt:     new Date(body.scheduledAt),
        durationMinutes: body.durationMinutes ? parseInt(body.durationMinutes) : 60,
        address:         body.address         || null,
        notes:           body.notes           || null,
      }
    })

    return NextResponse.json({ data: appointment })
  } catch {
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { id } = await params
    await db.appointment.delete({ where: { id } })
    return NextResponse.json({ message: 'Agendamento removido' })
  } catch {
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}