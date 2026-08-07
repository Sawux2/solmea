import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { db } from '@/lib/db'
import { BlogStatus } from '@prisma/client'

function calcReadingTime(content: string) {
  const words = content.replace(/<[^>]+>/g, '').split(/\s+/).length
  return Math.max(1, Math.ceil(words / 200))
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { id } = await params
    const post = await db.blogPost.findUnique({
      where: { id },
      include: {
        category: true,
        tags:     { include: { tag: true } },
        products: { include: { product: { select: { id: true, name: true, slug: true, price: true, images: true } } } },
      },
    })

    if (!post) return NextResponse.json({ error: 'Post não encontrado' }, { status: 404 })
    return NextResponse.json({ data: post })
  } catch (error) {
    console.error('GET /api/blog/[id]:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { id }  = await params
    const body    = await req.json()
    const {
      title, content, excerpt, coverImage,
      status, categoryId, tagIds, productIds,
      metaTitle, metaDesc,
    } = body

    const current = await db.blogPost.findUnique({ where: { id }, select: { status: true, publishedAt: true } })

    const data: Record<string, unknown> = {}
    if (title       !== undefined) data.title       = title
    if (content     !== undefined) { data.content = content; data.readingTime = calcReadingTime(content) }
    if (excerpt     !== undefined) data.excerpt     = excerpt
    if (coverImage  !== undefined) data.coverImage  = coverImage
    if (metaTitle   !== undefined) data.metaTitle   = metaTitle
    if (metaDesc    !== undefined) data.metaDesc    = metaDesc
    if (categoryId  !== undefined) data.categoryId  = categoryId || null

    if (status && Object.values(BlogStatus).includes(status)) {
      data.status = status
      if (status === 'PUBLICADO' && current?.status !== 'PUBLICADO') {
        data.publishedAt = new Date()
      }
    }

    // Atualiza tags e produtos (recria a relação)
    if (tagIds !== undefined) {
      await db.blogPostTag.deleteMany({ where: { postId: id } })
      if (tagIds.length > 0) {
        await db.blogPostTag.createMany({
          data: tagIds.map((tagId: string) => ({ postId: id, tagId }))
        })
      }
    }

    if (productIds !== undefined) {
      await db.blogPostProduct.deleteMany({ where: { postId: id } })
      if (productIds.length > 0) {
        await db.blogPostProduct.createMany({
          data: productIds.map((productId: string) => ({ postId: id, productId }))
        })
      }
    }

    const post = await db.blogPost.update({
      where: { id },
      data,
      include: {
        category: true,
        tags:     { include: { tag: true } },
        products: { include: { product: { select: { id: true, name: true, slug: true, price: true, images: true } } } },
      },
    })

    return NextResponse.json({ data: post })
  } catch (error) {
    console.error('PATCH /api/blog/[id]:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { id } = await params
    await db.blogPost.delete({ where: { id } })
    return NextResponse.json({ message: 'Post excluído' })
  } catch (error) {
    console.error('DELETE /api/blog/[id]:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}