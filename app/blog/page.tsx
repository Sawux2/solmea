import { db } from '@/lib/db'
import { getSettings } from '@/lib/settings'
import Link from 'next/link'
import type { Metadata } from 'next'

export async function generateMetadata(): Promise<Metadata> {
  const s    = await getSettings()
  const name = s.company_tradename || s.company_name
  return {
    title:       `Blog — ${name}`,
    description: `Artigos sobre segurança contra incêndio, AVCB, CLCB, extintores e muito mais. Dicas e informações da ${name}.`,
    openGraph: {
      title:       `Blog — ${name}`,
      description: 'Artigos sobre segurança contra incêndio.',
      type:        'website',
    },
  }
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; tag?: string; page?: string }>
}) {
  const params   = await searchParams
  const page     = parseInt(params.page || '1')
  const pageSize = 9

  const where: Record<string, unknown> = { status: 'PUBLICADO' }
  if (params.categoria) where.category = { slug: params.categoria }
  if (params.tag)       where.tags     = { some: { tag: { slug: params.tag } } }

  const [posts, total, categories, settings] = await Promise.all([
    db.blogPost.findMany({
      where,
      orderBy: { publishedAt: 'desc' },
      skip:    (page - 1) * pageSize,
      take:    pageSize,
      select: {
        id: true, title: true, slug: true, excerpt: true,
        coverImage: true, readingTime: true, publishedAt: true,
        category: { select: { name: true, slug: true } },
        tags:     { select: { tag: { select: { name: true, slug: true } } }, take: 3 },
      },
    }),
    db.blogPost.count({ where }),
    db.blogCategory.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { posts: { where: { status: 'PUBLICADO' } } } } } }),
    getSettings(),
  ])

  const totalPages = Math.ceil(total / pageSize)
  const companyName = settings.company_tradename || settings.company_name
  const whatsappNum = (settings.company_whatsapp || settings.company_phone || '').replace(/\D/g, '')
  const waUrl = `https://wa.me/55${whatsappNum}?text=${encodeURIComponent('Olá! Vim pelo blog e gostaria de mais informações.')}`

  // Schema.org Blog
  const schema = {
    '@context': 'https://schema.org',
    '@type':    'Blog',
    name:       `Blog — ${companyName}`,
    description:'Artigos sobre segurança contra incêndio',
    url:        `${process.env.NEXTAUTH_URL}/blog`,
    publisher: {
      '@type': 'Organization',
      name:    companyName,
      url:     process.env.NEXTAUTH_URL || '',
    },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="font-extrabold text-xl">
            <span style={{ color: '#CC2200' }}>Extin</span>
            <span style={{ color: '#1A2744' }}>Auto</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            <Link href="/"      className="hover:text-red-600 transition-colors">Início</Link>
            <Link href="/loja"  className="hover:text-red-600 transition-colors">Loja</Link>
            <Link href="/blog"  className="text-red-600 font-semibold">Blog</Link>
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

        {/* Hero do blog */}
        <div className="bg-gradient-to-br from-gray-900 to-red-950 text-white py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <span className="text-red-400 text-sm font-semibold uppercase tracking-widest">Blog</span>
            <h1 className="text-3xl md:text-4xl font-black mt-2 mb-3">
              Segurança contra Incêndio
            </h1>
            <p className="text-gray-300 max-w-xl mx-auto">
              Dicas, normas e informações para manter sua empresa protegida e regularizada.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col lg:flex-row gap-8">

            {/* Posts */}
            <div className="flex-1">

              {/* Filtro ativo */}
              {(params.categoria || params.tag) && (
                <div className="flex items-center gap-2 mb-6">
                  <span className="text-sm text-gray-500">Filtrando por:</span>
                  <span className="bg-red-100 text-red-700 text-sm px-3 py-1 rounded-full font-medium">
                    {params.categoria || params.tag}
                  </span>
                  <Link href="/blog" className="text-xs text-gray-400 hover:text-red-600 underline ml-1">
                    Limpar filtro
                  </Link>
                </div>
              )}

              {posts.length === 0 ? (
                <div className="text-center py-20 text-gray-400">
                  <p className="text-4xl mb-4">📝</p>
                  <p>Nenhum post encontrado.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {posts.map((post, i) => (
                    <Link key={post.id} href={`/blog/${post.slug}`}
                      className={`group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all ${
                        i === 0 && page === 1 ? 'md:col-span-2 xl:col-span-3' : ''
                      }`}>

                      {/* Imagem */}
                      <div className={`relative overflow-hidden bg-gray-100 ${
                        i === 0 && page === 1 ? 'aspect-video md:aspect-[3/1]' : 'aspect-video'
                      }`}>
                        {post.coverImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={post.coverImage} alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-red-900 to-gray-900 text-6xl">
                            🔥
                          </div>
                        )}
                        {post.category && (
                          <span className="absolute top-3 left-3 bg-red-600 text-white text-xs px-2.5 py-1 rounded-full font-medium">
                            {post.category.name}
                          </span>
                        )}
                      </div>

                      {/* Info */}
                      <div className="p-5">
                        <h2 className={`font-bold text-gray-900 group-hover:text-red-600 transition-colors line-clamp-2 mb-2 ${
                          i === 0 && page === 1 ? 'text-xl' : 'text-base'
                        }`}>
                          {post.title}
                        </h2>
                        {post.excerpt && (
                          <p className="text-gray-500 text-sm line-clamp-2 mb-3">{post.excerpt}</p>
                        )}
                        <div className="flex items-center justify-between text-xs text-gray-400">
                          <div className="flex items-center gap-2">
                            {post.publishedAt && (
                              <span>{new Date(post.publishedAt).toLocaleDateString('pt-BR')}</span>
                            )}
                            {post.readingTime && (
                              <span>· ⏱ {post.readingTime} min</span>
                            )}
                          </div>
                          <span className="text-red-600 font-medium group-hover:underline">Ler →</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {/* Paginação */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <Link key={p}
                      href={`/blog?${new URLSearchParams({ ...params, page: String(p) })}`}
                      className={`w-9 h-9 flex items-center justify-center rounded-xl text-sm font-medium transition-colors ${
                        p === page ? 'bg-red-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-red-300'
                      }`}>
                      {p}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Sidebar */}
            <aside className="w-full lg:w-64 shrink-0 space-y-6">

              {/* Categorias */}
              {categories.length > 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 p-5">
                  <h3 className="font-bold text-gray-900 mb-3 text-sm uppercase tracking-wide">Categorias</h3>
                  <div className="space-y-1">
                    <Link href="/blog"
                      className={`flex items-center justify-between text-sm py-1.5 px-2 rounded-lg transition-colors ${
                        !params.categoria ? 'text-red-600 font-semibold bg-red-50' : 'text-gray-600 hover:text-red-600 hover:bg-gray-50'
                      }`}>
                      <span>Todos os posts</span>
                      <span className="text-xs text-gray-400">{total}</span>
                    </Link>
                    {categories.map(cat => (
                      <Link key={cat.id} href={`/blog?categoria=${cat.slug}`}
                        className={`flex items-center justify-between text-sm py-1.5 px-2 rounded-lg transition-colors ${
                          params.categoria === cat.slug ? 'text-red-600 font-semibold bg-red-50' : 'text-gray-600 hover:text-red-600 hover:bg-gray-50'
                        }`}>
                        <span>{cat.name}</span>
                        <span className="text-xs text-gray-400">{cat._count.posts}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* CTA WhatsApp */}
              {whatsappNum && (
                <div className="bg-green-600 rounded-2xl p-5 text-white text-center">
                  <p className="text-2xl mb-2">💬</p>
                  <p className="font-bold mb-1">Fale com a gente</p>
                  <p className="text-green-100 text-xs mb-4">Tire suas dúvidas sobre segurança contra incêndio</p>
                  <a href={waUrl} target="_blank" rel="noopener noreferrer"
                    className="block bg-white text-green-700 font-bold text-sm px-4 py-2.5 rounded-xl hover:bg-green-50 transition-colors">
                    Iniciar conversa →
                  </a>
                </div>
              )}

              {/* Link loja */}
              <div className="bg-red-50 border border-red-100 rounded-2xl p-5 text-center">
                <p className="text-2xl mb-2">🛒</p>
                <p className="font-bold text-gray-900 mb-1 text-sm">Precisa de extintores?</p>
                <p className="text-gray-500 text-xs mb-3">Compre online com qualidade garantida</p>
                <Link href="/loja"
                  className="block bg-red-600 hover:bg-red-700 text-white font-bold text-sm px-4 py-2.5 rounded-xl transition-colors">
                  Ver loja →
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </main>

      {/* Footer simples */}
      <footer className="bg-gray-900 text-gray-500 py-8 text-center text-sm">
        <Link href="/" className="font-extrabold text-base">
          <span style={{ color: '#CC2200' }}>Extin</span>
          <span style={{ color: '#6B7280' }}>Auto</span>
        </Link>
        <p className="mt-2 text-xs">© {new Date().getFullYear()} {companyName}. Todos os direitos reservados.</p>
      </footer>
    </>
  )
}