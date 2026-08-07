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
    const transaction = await db.transaction.findUnique({
      where: { id },
      include: {
        order:     { select: { id: true, orderNumber: true } },
        createdBy: { select: { id: true, name: true } },
      }
    })

    if (!transaction) return NextResponse.json({ error: 'Transação não encontrada' }, { status: 404 })
    return NextResponse.json({ data: transaction })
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

    const transaction = await db.transaction.update({
      where: { id },
      data: {
        type:          body.type,
        amount:        parseFloat(body.amount),
        description:   body.description,
        paymentMethod: body.paymentMethod || null,
        date:          new Date(body.date),
        category:      body.category || null,
      }
    })

    return NextResponse.json({ data: transaction })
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
    await db.transaction.delete({ where: { id } })
    return NextResponse.json({ message: 'Transação removida' })
  } catch {
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}