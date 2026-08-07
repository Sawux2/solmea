import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0)
    const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

    const [
      totalCustomers,
      newCustomersThisMonth,
      newCustomersLastMonth,
      totalQuotes,
      quotesThisMonth,
      quotesByStatus,
      activeProjects,
      projectsByStatus,
      revenueThisMonth,
      revenueLastMonth,
      expiringDocuments,
      recentQuotes,
      recentCustomers,
      revenueByMonth,
    ] = await Promise.all([
      // ✅ CORRIGIDO: sem where desnecessário
      db.customer.count(),

      db.customer.count({ where: { createdAt: { gte: startOfMonth } } }),

      db.customer.count({
        where: { createdAt: { gte: startOfLastMonth, lte: endOfLastMonth } }
      }),

      db.quote.count(),

      db.quote.count({ where: { createdAt: { gte: startOfMonth } } }),

      db.quote.groupBy({
        by: ['status'],
        _count: { status: true },
      }),

      db.project.count({
        where: { status: { in: ['BACKLOG', 'EM_ANDAMENTO', 'AGUARDANDO_CLIENTE', 'EM_REVISAO'] } }
      }),

      db.project.groupBy({
        by: ['status'],
        _count: { status: true },
      }),

      db.transaction.aggregate({
        where: { type: 'RECEITA', date: { gte: startOfMonth } },
        _sum: { amount: true }
      }),

      db.transaction.aggregate({
        where: { type: 'RECEITA', date: { gte: startOfLastMonth, lte: endOfLastMonth } },
        _sum: { amount: true }
      }),

      db.document.findMany({
        where: { expirationDate: { gte: now, lte: in30Days } },
        include: { customer: { select: { id: true, name: true } } },
        orderBy: { expirationDate: 'asc' },
        take: 5
      }),

      db.quote.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          customer: { select: { id: true, name: true, companyName: true } }
        }
      }),

      db.customer.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),

      db.transaction.groupBy({
        by: ['date'],
        where: {
          type: 'RECEITA',
          date: { gte: new Date(now.getFullYear(), now.getMonth() - 5, 1) }
        },
        _sum: { amount: true },
      }),
    ])

    const customerGrowth = newCustomersLastMonth > 0
      ? Math.round(((newCustomersThisMonth - newCustomersLastMonth) / newCustomersLastMonth) * 100)
      : newCustomersThisMonth > 0 ? 100 : 0

    const lastMonthRevenue = revenueLastMonth._sum.amount || 0
    const thisMonthRevenue = revenueThisMonth._sum.amount || 0
    const revenueGrowth = lastMonthRevenue > 0
      ? Math.round(((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100)
      : thisMonthRevenue > 0 ? 100 : 0

    const monthlyRevenue = Array.from({ length: 6 }, (_, i) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1)
      const monthName = date.toLocaleDateString('pt-BR', { month: 'short' })
      const year = date.getFullYear()
      const month = date.getMonth()

      const total = revenueByMonth
        .filter(r => {
          const d = new Date(r.date)
          return d.getFullYear() === year && d.getMonth() === month
        })
        .reduce((sum, r) => sum + (r._sum.amount || 0), 0)

      return { month: monthName, value: total }
    })

    return NextResponse.json({
      data: {
        kpis: {
          totalCustomers,
          newCustomersThisMonth,
          customerGrowth,
          totalQuotes,
          quotesThisMonth,
          activeProjects,
          revenueThisMonth: thisMonthRevenue,
          revenueGrowth,
        },
        quotesByStatus: quotesByStatus.map(q => ({
          status: q.status,
          count: q._count.status
        })),
        projectsByStatus: projectsByStatus.map(p => ({
          status: p.status,
          count: p._count.status
        })),
        expiringDocuments,
        recentQuotes,
        recentCustomers,
        monthlyRevenue,
      }
    })
  } catch (error) {
    console.error('Erro ao buscar dashboard:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}