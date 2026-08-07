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

    const project = await db.project.findUnique({
      where: { id },
      include: {
        customer: true,
        responsible: { select: { id: true, name: true, email: true } },
        quote: { select: { id: true, quoteNumber: true, finalValue: true, estimatedValue: true } },
        documents: { orderBy: { createdAt: 'desc' } },
        appointments: {
          orderBy: { scheduledAt: 'asc' },
          include: { responsible: { select: { id: true, name: true } } }
        },
      }
    })

    if (!project) return NextResponse.json({ error: 'Projeto não encontrado' }, { status: 404 })

    return NextResponse.json({ data: project })
  } catch (error) {
    console.error('Erro ao buscar projeto:', error)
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

    const project = await db.project.update({
      where: { id },
      data: {
        ...body,
        startDate: body.startDate ? new Date(body.startDate) : null,
        endDate: body.endDate ? new Date(body.endDate) : null,
        deadline: body.deadline ? new Date(body.deadline) : null,
      }
    })

    return NextResponse.json({ data: project })
  } catch (error) {
    console.error('Erro ao atualizar projeto:', error)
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
    await db.project.delete({ where: { id } })

    return NextResponse.json({ message: 'Projeto removido' })
  } catch (error) {
    console.error('Erro ao deletar projeto:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}