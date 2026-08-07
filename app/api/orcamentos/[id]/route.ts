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

    const quote = await db.quote.findUnique({
      where: { id },
      include: {
        customer: true,
        items: { include: { service: true } },
        handledBy: { select: { id: true, name: true, email: true } },
        projects: { select: { id: true, projectNumber: true, name: true, status: true } },
      }
    })

    if (!quote) return NextResponse.json({ error: 'Orçamento não encontrado' }, { status: 404 })

    return NextResponse.json({ data: quote })
  } catch (error) {
    console.error('Erro ao buscar orçamento:', error)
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
    const { items, ...quoteData } = body

    // Atualiza o orçamento
    const quote = await db.quote.update({
      where: { id },
      data: quoteData,
    })

    // Se veio items, recria (delete all + create new)
    if (items) {
      await db.quoteItem.deleteMany({ where: { quoteId: id } })
      if (items.length > 0) {
        await db.quoteItem.createMany({
          data: items.map((item: { serviceId?: string; name: string; quantity: number; unitPrice?: number; notes?: string }) => ({
            quoteId: id,
            serviceId: item.serviceId || null,
            name: item.name,
            quantity: item.quantity || 1,
            unitPrice: item.unitPrice || null,
            notes: item.notes || null,
          }))
        })
      }
    }

    return NextResponse.json({ data: quote })
  } catch (error) {
    console.error('Erro ao atualizar orçamento:', error)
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

    await db.quote.delete({ where: { id } })

    return NextResponse.json({ message: 'Orçamento removido com sucesso' })
  } catch (error) {
    console.error('Erro ao deletar orçamento:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}