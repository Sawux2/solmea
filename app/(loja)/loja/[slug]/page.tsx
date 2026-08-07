import { db } from '@/lib/db'
import { getSettings } from '@/lib/settings'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import ProductPageClient from './product-page-client'

export const revalidate = 60

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const [product, settings] = await Promise.all([
    db.product.findUnique({ where: { slug } }),
    getSettings(),
  ])
  if (!product) return { title: 'Produto não encontrado' }

  return {
    title: `${product.name} | ${settings.company_tradename || settings.company_name}`,
    description: product.shortDesc || product.description || `Compre ${product.name}.`,
  }
}

export default async function ProdutoPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  const [product, settings] = await Promise.all([
    db.product.findUnique({
      where: { slug, isActive: true },
      include: { category: { select: { id: true, name: true } } },
    }),
    getSettings(),
  ])

  if (!product) notFound()

  const whatsappNum = (settings.company_whatsapp || settings.company_phone).replace(/\D/g, '')
  const companyName = settings.company_tradename || settings.company_name

  return (
    <ProductPageClient
      product={product as Parameters<typeof ProductPageClient>[0]['product']}
      whatsappNum={whatsappNum}
      companyName={companyName}
    />
  )
}