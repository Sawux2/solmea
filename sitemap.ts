import { db } from '@/lib/db'
import { MetadataRoute } from 'next'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXTAUTH_URL || 'https://seusite.com.br'

  const [posts, products] = await Promise.all([
    db.blogPost.findMany({
      where:   { status: 'PUBLICADO' },
      select:  { slug: true, updatedAt: true },
      orderBy: { publishedAt: 'desc' },
    }),
    db.product.findMany({
      where:   { isActive: true },
      select:  { slug: true, updatedAt: true },
    }),
  ])

  return [
    { url: base,        lastModified: new Date(), changeFrequency: 'weekly',  priority: 1.0 },
    { url: `${base}/loja`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/blog`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    ...posts.map(p => ({
      url:             `${base}/blog/${p.slug}`,
      lastModified:    p.updatedAt,
      changeFrequency: 'weekly'  as const,
      priority:        0.8,
    })),
    ...products.map(p => ({
      url:             `${base}/loja/${p.slug}`,
      lastModified:    p.updatedAt,
      changeFrequency: 'weekly'  as const,
      priority:        0.7,
    })),
  ]
}