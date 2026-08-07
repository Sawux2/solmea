// Endpoint exclusivo para mover cards no Kanban
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { db } from '@/lib/db'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { id } = await params
    const { status } = await req.json()

    const validStatuses = ['BACKLOG', 'EM_ANDAMENTO', 'AGUARDANDO_CLIENTE', 'EM_REVISAO', 'CONCLUIDO', 'CANCELADO']
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Status inválido' }, { status: 400 })
    }

    // Se concluído, registra data de conclusão
    const updateData: Record<string, unknown> = { status }
    if (status === 'CONCLUIDO') updateData.endDate = new Date()

    const project = await db.project.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json({ data: project })
  } catch (error) {
    console.error('Erro ao atualizar status:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}