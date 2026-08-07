import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { db } from '@/lib/db'
import { createClient } from '@supabase/supabase-js'

// Cliente Supabase com service role para deletar arquivos do Storage
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Extrai o path do arquivo a partir da URL pública
// Ex: "https://xxx.supabase.co/storage/v1/object/public/imagens/produtos/abc.jpg"
//  → "produtos/abc.jpg"
function extractStoragePath(url: string): string | null {
  try {
    const marker = '/object/public/imagens/'
    const idx    = url.indexOf(marker)
    if (idx === -1) return null
    return decodeURIComponent(url.slice(idx + marker.length))
  } catch {
    return null
  }
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const product = await db.product.findUnique({
      where:   { id },
      include: { category: { select: { id: true, name: true } } },
    })
    if (!product) return NextResponse.json({ error: 'Produto não encontrado' }, { status: 404 })
    return NextResponse.json({ data: product })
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
    const body   = await req.json()

    const slug = body.slug || body.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')

    const product = await db.product.update({
      where: { id },
      data: {
        name:         body.name,
        slug,
        description:  body.description  || null,
        shortDesc:    body.shortDesc     || null,
        price:        parseFloat(body.price),
        comparePrice: body.comparePrice  ? parseFloat(body.comparePrice) : null,
        costPrice:    body.costPrice     ? parseFloat(body.costPrice)    : null,
        stockQty:     body.stockQty      ? parseInt(body.stockQty)       : 0,
        sku:          body.sku           || null,
        weight:       body.weight        ? parseFloat(body.weight)       : null,
        categoryId:   body.categoryId    || null,
        isActive:     body.isActive      ?? true,
        isFeatured:   body.isFeatured    ?? false,
        images:       body.images        || [],
      },
    })

    return NextResponse.json({ data: product })
  } catch {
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

    // 1. Busca o produto para pegar as URLs das imagens antes de deletar
    const product = await db.product.findUnique({
      where:  { id },
      select: { images: true },
    })

    // 2. Deleta o produto do banco
    await db.product.delete({ where: { id } })

    // 3. Remove as imagens do Supabase Storage (best-effort — não falha se der erro)
    if (product?.images && product.images.length > 0) {
      const paths = (product.images as string[])
        .map(extractStoragePath)
        .filter((p): p is string => p !== null)

      if (paths.length > 0) {
        const { error } = await supabase.storage
          .from('imagens')
          .remove(paths)

        if (error) {
          // Loga mas não falha — produto já foi deletado do banco
          console.warn('Aviso: erro ao remover imagens do Storage:', error.message)
        }
      }
    }

    return NextResponse.json({ message: 'Produto e imagens removidos com sucesso' })
  } catch {
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}