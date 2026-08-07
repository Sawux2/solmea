import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const pageSize = parseInt(searchParams.get('pageSize') || '100')

    const services = await db.service.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
      take: pageSize,
    })

    return NextResponse.json({ data: services })
  } catch (error) {
    console.error('Erro ao listar serviços:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}