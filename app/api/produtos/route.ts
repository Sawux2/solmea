import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const search     = searchParams.get('search')     || ''
    const categoryId = searchParams.get('categoryId') || ''
    const isActive   = searchParams.get('isActive')
    const isFeatured = searchParams.get('isFeatured')
    const page       = parseInt(searchParams.get('page')     || '1')
    const pageSize   = parseInt(searchParams.get('pageSize') || '20')

    const where: Record<string, unknown> = {}

    if (search) {
      where.OR = [
        { name:        { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { sku:         { contains: search, mode: 'insensitive' } },
      ]
    }
    if (categoryId)           where.categoryId = categoryId
    if (isActive   === 'true') where.isActive   = true
    if (isActive   === 'false') where.isActive  = false
    if (isFeatured === 'true') where.isFeatured = true

    const [data, total] = await Promise.all([
      db.product.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          category: { select: { id: true, name: true } },
        }
      }),
      db.product.count({ where }),
    ])

    return NextResponse.json({ data, total })
  } catch (error) {
    console.error('Erro ao listar produtos:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const body = await req.json()

    // Gera slug a partir do nome
    const slug = body.slug || body.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')

    const product = await db.product.create({
      data: {
        name:            body.name,
        slug,
        description:     body.description     || null,
        shortDesc:       body.shortDesc        || null,
        price:           parseFloat(body.price),
        comparePrice:    body.comparePrice     ? parseFloat(body.comparePrice)  : null,
        costPrice:       body.costPrice        ? parseFloat(body.costPrice)     : null,
        stockQty:        body.stockQty         ? parseInt(body.stockQty)        : 0,
        sku:             body.sku              || null,
        weight:          body.weight           ? parseFloat(body.weight)        : null,
        categoryId:      body.categoryId       || null,
        isActive:        body.isActive         ?? true,
        isFeatured:      body.isFeatured       ?? false,
        images:          body.images           || [],
      }
    })

    return NextResponse.json({ data: product }, { status: 201 })
  } catch (error) {
    console.error('Erro ao criar produto:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}