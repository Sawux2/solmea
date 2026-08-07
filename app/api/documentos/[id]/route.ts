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
    const document = await db.document.findUnique({
      where: { id },
      include: {
        customer: true,
        project: { select: { id: true, name: true, projectNumber: true } },
      }
    })

    if (!document) return NextResponse.json({ error: 'Documento não encontrado' }, { status: 404 })
    return NextResponse.json({ data: document })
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

    const document = await db.document.update({
      where: { id },
      data: {
        name: body.name,
        type: body.type,
        protocol: body.protocol || null,
        customerId: body.customerId,
        projectId: body.projectId || null,
        issueDate: body.issueDate ? new Date(body.issueDate) : null,
        expirationDate: body.expirationDate ? new Date(body.expirationDate) : null,
      }
    })

    return NextResponse.json({ data: document })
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
    await db.document.delete({ where: { id } })
    return NextResponse.json({ message: 'Documento removido' })
  } catch {
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}