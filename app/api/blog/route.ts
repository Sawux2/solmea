import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { db } from '@/lib/db'
import { BlogStatus } from '@prisma/client'

function toSlug(str: string) {
  return str.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim().replace(/\s+/g, '-')
}

function calcReadingTime(content: string) {
  const words = content.replace(/<[^>]+>/g, '').split(/\s+/).length
  return Math.max(1, Math.ceil(words / 200))
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const search   = searchParams.get('search') || ''
    const status   = searchParams.get('status') as BlogStatus | null
    const page     = parseInt(searchParams.get('page')     || '1')
    const pageSize = parseInt(searchParams.get('pageSize') || '20')

    const where: Record<string, unknown> = {}
    if (status) where.status = status
    if (search) where.OR = [
      { title:   { contains: search, mode: 'insensitive' } },
      { excerpt: { contains: search, mode: 'insensitive' } },
    ]

    const [data, total] = await Promise.all([
      db.blogPost.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip:    (page - 1) * pageSize,
        take:    pageSize,
        include: {
          category: { select: { id: true, name: true } },
          tags:     { include: { tag: true } },
          products: { include: { product: { select: { id: true, name: true, slug: true, price: true, images: true } } } },
        },
      }),
      db.blogPost.count({ where }),
    ])

    return NextResponse.json({ data, total })
  } catch (error) {
    console.error('GET /api/blog:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const body = await req.json()
    const {
      title, content, excerpt, coverImage,
      status, categoryId, tagIds, productIds,
      metaTitle, metaDesc, publishedAt,
    } = body

    if (!title) return NextResponse.json({ error: 'Título obrigatório' }, { status: 400 })

    // Gera slug único
    let slug = toSlug(title)
    const exists = await db.blogPost.findUnique({ where: { slug } })
    if (exists) slug = `${slug}-${Date.now().toString().slice(-4)}`

    const readingTime = content ? calcReadingTime(content) : 1

    const post = await db.blogPost.create({
      data: {
        title,
        slug,
        content:     content    || '',
        excerpt:     excerpt    || null,
        coverImage:  coverImage || null,
        status:      status     || 'RASCUNHO',
        metaTitle:   metaTitle  || null,
        metaDesc:    metaDesc   || null,
        readingTime,
        publishedAt: status === 'PUBLICADO' ? (publishedAt ? new Date(publishedAt) : new Date()) : null,
        ...(categoryId ? { categoryId } : {}),
        tags: tagIds?.length ? {
          create: tagIds.map((tagId: string) => ({ tagId }))
        } : undefined,
        products: productIds?.length ? {
          create: productIds.map((productId: string) => ({ productId }))
        } : undefined,
      },
      include: {
        category: true,
        tags:     { include: { tag: true } },
        products: { include: { product: true } },
      },
    })

    return NextResponse.json({ data: post }, { status: 201 })
  } catch (error) {
    console.error('POST /api/blog:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}