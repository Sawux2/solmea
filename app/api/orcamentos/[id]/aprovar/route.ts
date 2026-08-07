// ⭐ CONEXÃO CRÍTICA: Orçamento aprovado → cria Projeto automaticamente
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { db } from '@/lib/db'

async function generateProjectNumber(): Promise<string> {
  const count = await db.project.count()
  const year = new Date().getFullYear()
  return `PRJ-${year}-${String(count + 1).padStart(4, '0')}`
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { id } = await params
    const body = await req.json()
    const { finalValue, projectName, projectType } = body

    // Busca o orçamento com cliente
    const quote = await db.quote.findUnique({
      where: { id },
      include: {
        customer: true,
        items: true,
      }
    })

    if (!quote) return NextResponse.json({ error: 'Orçamento não encontrado' }, { status: 404 })
    if (quote.status === 'APROVADO') return NextResponse.json({ error: 'Orçamento já foi aprovado' }, { status: 400 })

    const projectNumber = await generateProjectNumber()

    // Transação: aprova orçamento + cria projeto ao mesmo tempo
    const [updatedQuote, project] = await db.$transaction([
      // 1. Atualiza status do orçamento para APROVADO
      db.quote.update({
        where: { id },
        data: {
          status: 'APROVADO',
          finalValue: finalValue || quote.estimatedValue,
        }
      }),
      // 2. Cria o projeto vinculado ao orçamento e cliente
      db.project.create({
        data: {
          projectNumber,
          name: projectName || `Projeto - ${quote.customer.name}`,
          customerId: quote.customerId,
          quoteId: id,
          type: projectType || 'OUTROS',
          status: 'BACKLOG',
          responsibleId: session.user.id,
          description: quote.description,
        }
      })
    ])

    return NextResponse.json({
      data: { quote: updatedQuote, project },
      message: `Orçamento aprovado! Projeto ${projectNumber} criado.`
    })
  } catch (error) {
    console.error('Erro ao aprovar orçamento:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}