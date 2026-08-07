import { db } from '@/lib/db'
import { getSettings } from '@/lib/settings'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'

interface Props { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post     = await db.blogPost.findUnique({ where: { slug, status: 'PUBLICADO' } })
  if (!post) return { title: 'Post não encontrado' }
  const s    = await getSettings()
  const name = s.company_tradename || s.company_name
  return {
    title:       post.metaTitle || `${post.title} — ${name}`,
    description: post.metaDesc  || post.excerpt || '',
    openGraph: {
      title:       post.metaTitle || post.title,
      description: post.metaDesc  || post.excerpt || '',
      type:        'article',
      images:      post.coverImage ? [post.coverImage] : [],
      publishedTime: post.publishedAt?.toISOString(),
    },
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params

  const [post, settings] = await Promise.all([
    db.blogPost.findUnique({
      where: { slug, status: 'PUBLICADO' },
      include: {
        category: true,
        tags:     { include: { tag: true } },
        products: {
          include: {
            product: {
              select: { id: true, name: true, slug: true, price: true, comparePrice: true, images: true, stockQty: true },
            },
          },
        },
      },
    }),
    getSettings(),
  ])

  if (!post) notFound()

  // Posts relacionados (mesma categoria, exceto este)
  const relacionados = await db.blogPost.findMany({
    where: {
      status:     'PUBLICADO',
      categoryId: post.categoryId || undefined,
      id:         { not: post.id },
    },
    take:    3,
    orderBy: { publishedAt: 'desc' },
    select:  { id: true, title: true, slug: true, coverImage: true, readingTime: true, publishedAt: true },
  })

  const companyName = settings.company_tradename || settings.company_name
  const whatsappNum = (settings.company_whatsapp || settings.company_phone || '').replace(/\D/g, '')
  const waUrl       = `https://wa.me/55${whatsappNum}?text=${encodeURIComponent(`Olá! Li o artigo "${post.title}" e gostaria de mais informações.`)}`
  const postUrl     = `${process.env.NEXTAUTH_URL}/blog/${slug}`

  // Detecta se é um post FAQ (tem perguntas H3 dentro do conteúdo)
  const h3Matches  = post.content.match(/<h3[^>]*>(.*?)<\/h3>/gi) || []
  const h3Texts    = h3Matches.map(h => h.replace(/<[^>]+>/g, '').trim())
  // Extrai pares pergunta/resposta para FAQPage Schema
  const faqItems   = h3Texts.length >= 3 ? h3Texts.slice(0, 8).map(q => ({
    '@type':          'Question',
    name:             q,
    acceptedAnswer:   { '@type': 'Answer', text: q },
  })) : []

  // ── Schema.org ────────────────────────────────────────────────────────
  const articleSchema = {
    '@context':        'https://schema.org',
    '@type':           'Article',
    headline:          post.title,
    description:       post.excerpt || post.metaDesc || '',
    image:             post.coverImage || '',
    datePublished:     post.publishedAt?.toISOString() || post.createdAt.toISOString(),
    dateModified:      post.updatedAt.toISOString(),
    author: {
      '@type': 'Organization',
      name:    companyName,
      url:     process.env.NEXTAUTH_URL || '',
    },
    publisher: {
      '@type': 'Organization',
      name:    companyName,
      url:     process.env.NEXTAUTH_URL || '',
    },
    mainEntityOfPage:  { '@type': 'WebPage', '@id': postUrl },
    ...(post.readingTime ? { timeRequired: `PT${post.readingTime}M` } : {}),
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type':    'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início',     item: process.env.NEXTAUTH_URL },
      { '@type': 'ListItem', position: 2, name: 'Blog',       item: `${process.env.NEXTAUTH_URL}/blog` },
      { '@type': 'ListItem', position: 3, name: post.title,   item: postUrl },
    ],
  }

  const faqSchema = faqItems.length >= 3 ? {
    '@context': 'https://schema.org',
    '@type':    'FAQPage',
    mainEntity: faqItems,
  } : null

  const formatBRL = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />}

      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="font-extrabold text-xl">
            <span style={{ color: '#CC2200' }}>Extin</span>
            <span style={{ color: '#1A2744' }}>Auto</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            <Link href="/"     className="hover:text-red-600 transition-colors">Início</Link>
            <Link href="/loja" className="hover:text-red-600 transition-colors">Loja</Link>
            <Link href="/blog" className="text-red-600 font-semibold">Blog</Link>
          </nav>
          {whatsappNum && (
            <a href={waUrl} target="_blank" rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors">
              💬 WhatsApp
            </a>
          )}
        </div>
      </header>

      <main className="min-h-screen bg-gray-50">

        {/* Breadcrumb */}
        <div className="bg-white border-b border-gray-100">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <nav className="flex items-center gap-2 text-xs text-gray-400">
              <Link href="/"     className="hover:text-red-600">Início</Link>
              <span>/</span>
              <Link href="/blog" className="hover:text-red-600">Blog</Link>
              {post.category && (
                <>
                  <span>/</span>
                  <Link href={`/blog?categoria=${post.category.slug}`} className="hover:text-red-600">{post.category.name}</Link>
                </>
              )}
              <span>/</span>
              <span className="text-gray-600 truncate max-w-48">{post.title}</span>
            </nav>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

          {/* Meta do post */}
          <div className="mb-6">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {post.category && (
                <Link href={`/blog?categoria=${post.category.slug}`}
                  className="bg-red-600 text-white text-xs px-3 py-1 rounded-full font-medium hover:bg-red-700 transition-colors">
                  {post.category.name}
                </Link>
              )}
              {post.tags.map(({ tag }) => (
                <Link key={tag.slug} href={`/blog?tag=${tag.slug}`}
                  className="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full hover:bg-gray-200 transition-colors">
                  #{tag.name}
                </Link>
              ))}
            </div>

            <h1 className="text-3xl md:text-4xl font-black text-gray-900 leading-tight mb-4">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="text-lg text-gray-500 leading-relaxed mb-4">{post.excerpt}</p>
            )}

            <div className="flex items-center gap-4 text-sm text-gray-400 pb-6 border-b border-gray-100">
              <span>✍️ {companyName}</span>
              {post.publishedAt && (
                <span>📅 {new Date(post.publishedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
              )}
              {post.readingTime && <span>⏱ {post.readingTime} min de leitura</span>}
            </div>
          </div>

          {/* Imagem de capa */}
          {post.coverImage && (
            <div className="rounded-2xl overflow-hidden mb-8 aspect-video">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
            </div>
          )}

          {/* Conteúdo */}
          <article
            className="prose prose-lg max-w-none
              prose-headings:font-black prose-headings:text-gray-900
              prose-h2:text-2xl prose-h2:mt-8 prose-h2:mb-4
              prose-h3:text-xl prose-h3:mt-6 prose-h3:mb-3
              prose-p:text-gray-600 prose-p:leading-relaxed
              prose-a:text-red-600 prose-a:no-underline hover:prose-a:underline
              prose-strong:text-gray-900
              prose-ul:text-gray-600 prose-ol:text-gray-600
              prose-li:marker:text-red-500
              prose-blockquote:border-red-500 prose-blockquote:bg-red-50 prose-blockquote:rounded-r-xl prose-blockquote:py-1
              prose-img:rounded-2xl prose-img:shadow-md
              prose-code:text-red-600 prose-code:bg-red-50 prose-code:px-1 prose-code:rounded"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="mt-8 pt-6 border-t border-gray-100 flex flex-wrap gap-2">
              <span className="text-sm text-gray-400">Tags:</span>
              {post.tags.map(({ tag }) => (
                <Link key={tag.slug} href={`/blog?tag=${tag.slug}`}
                  className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full hover:bg-red-50 hover:text-red-600 transition-colors">
                  #{tag.name}
                </Link>
              ))}
            </div>
          )}

          {/* ── CTA Produtos vinculados ───────────────────────────────── */}
          {post.products.length > 0 && (
            <div className="mt-10 bg-gradient-to-br from-red-50 to-orange-50 border border-red-100 rounded-3xl p-6 md:p-8">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">🛒</span>
                <h3 className="font-black text-gray-900 text-lg">Produtos mencionados neste artigo</h3>
              </div>
              <p className="text-gray-500 text-sm mb-6">
                Equipamentos certificados disponíveis na nossa loja com entrega rápida.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {post.products.map(({ product: p }) => {
                  const discount = p.comparePrice ? Math.round(((p.comparePrice - p.price) / p.comparePrice) * 100) : 0
                  return (
                    <Link key={p.id} href={`/loja/${p.slug}`}
                      className="group bg-white rounded-2xl border border-white hover:border-red-200 overflow-hidden hover:shadow-lg transition-all">
                      <div className="aspect-square bg-gray-50 overflow-hidden relative">
                        {(p.images as string[])[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={(p.images as string[])[0]} alt={p.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-4xl">🧯</div>
                        )}
                        {discount > 0 && (
                          <span className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">-{discount}%</span>
                        )}
                      </div>
                      <div className="p-3">
                        <p className="text-sm font-semibold text-gray-900 line-clamp-2 mb-1">{p.name}</p>
                        <div>
                          {p.comparePrice && (
                            <p className="text-xs text-gray-400 line-through">{formatBRL(p.comparePrice)}</p>
                          )}
                          <p className="text-base font-black text-red-600">{formatBRL(p.price)}</p>
                        </div>
                        <span className="mt-2 block text-center text-xs bg-red-600 group-hover:bg-red-700 text-white py-1.5 rounded-lg font-semibold transition-colors">
                          Ver produto →
                        </span>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          )}

          {/* ── CTA WhatsApp ─────────────────────────────────────────── */}
          {whatsappNum && (
            <div className="mt-8 bg-green-600 rounded-3xl p-6 md:p-8 text-white text-center">
              <p className="text-2xl mb-2">💬</p>
              <h3 className="font-black text-xl mb-2">Ficou com dúvidas?</h3>
              <p className="text-green-100 mb-5">
                Nossa equipe está pronta para te ajudar com orçamentos e informações técnicas.
              </p>
              <a href={waUrl} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white text-green-700 font-black px-6 py-3 rounded-xl hover:bg-green-50 transition-colors">
                Falar no WhatsApp →
              </a>
            </div>
          )}

          {/* ── Posts relacionados ───────────────────────────────────── */}
          {relacionados.length > 0 && (
            <div className="mt-12 pt-8 border-t border-gray-100">
              <h3 className="font-black text-xl text-gray-900 mb-6">Artigos relacionados</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relacionados.map(r => (
                  <Link key={r.id} href={`/blog/${r.slug}`}
                    className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-md hover:-translate-y-1 transition-all">
                    <div className="aspect-video bg-gray-100 overflow-hidden">
                      {r.coverImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={r.coverImage} alt={r.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-red-900 to-gray-900 text-4xl">🔥</div>
                      )}
                    </div>
                    <div className="p-4">
                      <p className="text-sm font-semibold text-gray-900 line-clamp-2 group-hover:text-red-600 transition-colors">{r.title}</p>
                      {r.readingTime && <p className="text-xs text-gray-400 mt-1">⏱ {r.readingTime} min</p>}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Voltar ao blog */}
          <div className="mt-10 text-center">
            <Link href="/blog"
              className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600 transition-colors">
              ← Voltar ao blog
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-500 py-8 text-center text-sm">
        <Link href="/" className="font-extrabold text-base">
          <span style={{ color: '#CC2200' }}>Extin</span>
          <span style={{ color: '#6B7280' }}>Auto</span>
        </Link>
        <p className="mt-2 text-xs">© {new Date().getFullYear()} {companyName}. Todos os direitos reservados.</p>
      </footer>

      {/* WhatsApp flutuante */}
      {whatsappNum && (
        <a href={waUrl} target="_blank" rel="noopener noreferrer"
          className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-green-500 hover:bg-green-600 text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110">
          <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
        </a>
      )}
    </>
  )
}