import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const today = new Date()
    const in7days = new Date()
    in7days.setDate(today.getDate() + 7)
    const in30days = new Date()
    in30days.setDate(today.getDate() + 30)

    // Início e fim do dia de hoje
const startOfDay = new Date(today.getTime() - 12 * 60 * 60 * 1000)
const endOfDay   = new Date(today.getTime() + 36 * 60 * 60 * 1000)

    const docSelect = {
      id: true,
      name: true,
      type: true,
      expirationDate: true,
      customer: { select: { name: true } },
    }

    const [vencidos, em7dias, em30dias, agendamentosHoje] = await Promise.all([
      // Documentos já vencidos
      db.document.findMany({
        where: { expirationDate: { lt: today } },
        select: docSelect,
        orderBy: { expirationDate: 'asc' },
        take: 10,
      }),

      // Documentos vencem em até 7 dias
      db.document.findMany({
        where: { expirationDate: { gte: today, lte: in7days } },
        select: docSelect,
        orderBy: { expirationDate: 'asc' },
        take: 10,
      }),

      // Documentos vencem entre 7 e 30 dias
      db.document.findMany({
        where: { expirationDate: { gt: in7days, lte: in30days } },
        select: docSelect,
        orderBy: { expirationDate: 'asc' },
        take: 10,
      }),

      // Agendamentos de hoje não concluídos/cancelados
      db.appointment.findMany({
        where: {
          scheduledAt: { gte: startOfDay, lte: endOfDay },
          status: { notIn: ['CONCLUIDO', 'CANCELADO'] },
        },
        select: {
          id: true,
          type: true,
          scheduledAt: true,
          status: true,
          customer: { select: { name: true } },
        },
        orderBy: { scheduledAt: 'asc' },
        take: 10,
      }),
    ])

    const totalAlertas =
      vencidos.length + em7dias.length + em30dias.length + agendamentosHoje.length

    return NextResponse.json({
      vencidos,
      em7dias,
      em30dias,
      agendamentosHoje,
      totalAlertas,
    })
  } catch (error) {
    console.error('Erro ao buscar alertas:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}