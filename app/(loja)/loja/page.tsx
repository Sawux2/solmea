import Link from 'next/link'
import { db } from '@/lib/db'
import { getSettings } from '@/lib/settings'
import { Package, Star, ChevronRight, Flame, ShieldCheck, Clock, Award, Users } from 'lucide-react'
import StoreClient from './store-client'

function formatBRL(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function calcDiscount(price: number, compare: number) {
  return Math.round(((compare - price) / compare) * 100)
}

export const revalidate = 60

export default async function LojaPage() {
  const [featured, all, settings, stats] = await Promise.all([
    db.product.findMany({
      where: { isActive: true, isFeatured: true },
      orderBy: { createdAt: 'desc' },
      take: 4,
    }),
    db.product.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { category: { select: { id: true, name: true } } },
    }),
    getSettings(),
    // Contadores reais do banco
    Promise.all([
      db.customer.count(),
      db.project.count(),
      db.document.count({ where: { type: 'AVCB' } }),
    ]).then(([clientes, projetos, avcbs]) => ({ clientes, projetos, avcbs })),
  ])

  const companyName = settings.company_tradename || settings.company_name
  const whatsappNum = (settings.company_whatsapp || settings.company_phone).replace(/\D/g, '')

  // Categorias únicas dos produtos
  const categories = Array.from(
    new Map(
      all
        .filter(p => p.category)
        .map(p => [p.category!.id, p.category!])
    ).values()
  )

  // Depoimentos fixos (futuramente virão do banco)
  const testimonials = [
    {
      name: 'Carlos Mendes',
      role: 'Gerente Predial',
      text: 'Atendimento excelente! Resolveram nosso AVCB em tempo recorde. Super recomendo.',
      stars: 5,
    },
    {
      name: 'Ana Paula Lima',
      role: 'Diretora Administrativa',
      text: 'Empresa muito competente. Os extintores chegaram rápido e com certificação em dia.',
      stars: 5,
    },
    {
      name: 'Roberto Alves',
      role: 'Proprietário de Restaurante',
      text: 'Já usamos os serviços 3 vezes. Confiança total na equipe técnica deles.',
      stars: 5,
    },
  ]

  return (
    <div>

      {/* ── Hero ── */}
      <section className="relative bg-gradient-to-br from-gray-900 via-red-950 to-gray-900 text-white overflow-hidden">
        {/* Padrão de fundo decorativo */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-10 w-32 h-32 border-2 border-white rounded-full" />
          <div className="absolute top-32 right-20 w-16 h-16 border border-white rounded-full" />
          <div className="absolute bottom-10 left-1/3 w-24 h-24 border border-white rounded-full" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-red-600 bg-opacity-20 border border-red-500 border-opacity-30 rounded-full px-4 py-1.5 mb-6">
              <Flame className="w-4 h-4 text-red-400" />
              <span className="text-sm text-red-300 font-medium">Segurança é prioridade — {companyName}</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-black mb-5 leading-tight tracking-tight">
              Equipamentos de<br />
              <span className="text-red-400">Segurança contra</span><br />
              <span className="text-white">Incêndio</span>
            </h1>

            <p className="text-gray-300 text-lg md:text-xl mb-10 max-w-xl mx-auto leading-relaxed">
              Extintores, sinalizações e equipamentos certificados.<br />
              Entrega rápida para toda SP e região.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a href="#produtos"
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-xl font-bold text-lg transition-colors shadow-lg shadow-red-900">
                Ver produtos <ChevronRight className="w-5 h-5" />
              </a>
              {whatsappNum && (
                <a href={`https://wa.me/55${whatsappNum}?text=${encodeURIComponent('Olá! Gostaria de solicitar um orçamento.')}`}
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-8 py-4 rounded-xl font-bold text-lg transition-colors shadow-lg"
>       
                              
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  Solicitar Orçamento
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Selos de confiança — dentro do hero */}
        <div className="border-t border-white border-opacity-10 bg-black bg-opacity-20">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-300">
              {[
                { icon: ShieldCheck, text: 'CREA Credenciado' },
                { icon: Award,       text: 'Certificado INMETRO' },
                { icon: Clock,  text: 'Atendimento especializado' },
                { icon: Users,  text: `${stats.clientes}+ clientes atendidos` },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-red-400" />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Contadores animados ── */}
      <section className="bg-white border-b border-gray-100 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { value: stats.clientes,  label: 'Clientes atendidos',   suffix: '+' },
              { value: stats.projetos,  label: 'Projetos concluídos',  suffix: '+' },
              { value: stats.avcbs,     label: 'AVCBs emitidos',       suffix: '+' },
              { value: 20,              label: 'Anos de experiência',   suffix: '' },
            ].map(({ value, label, suffix }) => (
              <div key={label} className="py-2">
                <p className="text-3xl md:text-4xl font-black text-red-600">
                  {value > 0 ? value : '—'}{suffix}
                </p>
                <p className="text-sm text-gray-500 mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        {/* ── Destaques ── */}
        {featured.length > 0 && (
          <section className="mb-14">
            <div className="flex items-center gap-2 mb-6">
              <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
              <h2 className="text-xl font-bold text-gray-900">Produtos em Destaque</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {featured.map(p => <ProductCard key={p.id} product={p} featured />)}
            </div>
          </section>
        )}

        {/* ── Todos os produtos com filtro de categoria ── */}
        <section id="produtos">
          <StoreClient
            products={all.map(p => ({
              id:           p.id,
              name:         p.name,
              slug:         p.slug,
              price:        p.price,
              comparePrice: p.comparePrice,
              shortDesc:    p.shortDesc,
              images:       p.images as string[],
              stockQty:     p.stockQty,
              isFeatured:   p.isFeatured,
              category:     p.category,
            }))}
            categories={categories}
          />
        </section>
      </div>

      {/* ── Depoimentos ── */}
      <section className="bg-gray-50 border-t border-gray-100 py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">O que nossos clientes dizem</h2>
            <p className="text-gray-500">Mais de 500 empresas confiam na {companyName}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                {/* Estrelas */}
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: t.stars }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-600 text-sm leading-relaxed mb-4">{t.text}</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-red-100 rounded-full flex items-center justify-center text-red-600 font-bold text-sm">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{t.name}</p>
                    <p className="text-xs text-gray-400">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA WhatsApp ── */}
      {whatsappNum && (
        <section className="bg-gradient-to-r from-green-600 to-green-700 py-14 px-4">
          <div className="max-w-2xl mx-auto text-center text-white">
            <p className="text-3xl font-black mb-3">Precisa de ajuda para escolher?</p>
            <p className="text-green-100 mb-8 text-lg">
              Fale agora com um especialista da {companyName} e receba uma indicação personalizada.
            </p>
            <a href={`https://wa.me/55${whatsappNum}?text=${encodeURIComponent('Olá! Vim da loja online e gostaria de ajuda.')}`}
              target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-white text-green-700 hover:bg-green-50 px-8 py-4 rounded-xl font-bold text-lg transition-colors shadow-lg">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Falar no WhatsApp agora
            </a>
          </div>
        </section>
      )}
    </div>
  )
}

// ── Card de produto ──
function ProductCard({ product, featured }: {
  product: {
    id: string; name: string; slug: string; price: number
    comparePrice: number | null; shortDesc: string | null
    images: string[]; stockQty: number; isFeatured: boolean
  }
  featured?: boolean
}) {
  const discount = product.comparePrice ? calcDiscount(product.price, product.comparePrice) : 0
  const inStock  = product.stockQty > 0

  return (
    <Link href={`/loja/${product.slug}`}
      className={`group bg-white rounded-2xl border overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1 ${
        featured ? 'border-yellow-200 ring-2 ring-yellow-100' : 'border-gray-100'
      }`}>
      <div className="relative aspect-square bg-gray-50 overflow-hidden">
        {product.images[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.images[0]} alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-12 h-12 text-gray-200" />
          </div>
        )}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {discount > 0 && (
            <span className="bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow">-{discount}%</span>
          )}
          {featured && (
            <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-0.5 rounded-full shadow">⭐ Destaque</span>
          )}
          {!inStock && (
            <span className="bg-gray-700 text-white text-xs font-medium px-2 py-0.5 rounded-full">Esgotado</span>
          )}
        </div>
      </div>
      <div className="p-4">
        <p className="font-semibold text-gray-900 text-sm leading-snug mb-1 line-clamp-2">{product.name}</p>
        {product.shortDesc && (
          <p className="text-xs text-gray-400 mb-3 line-clamp-1">{product.shortDesc}</p>
        )}
        <div className="flex items-end justify-between">
          <div>
            {product.comparePrice && (
              <p className="text-xs text-gray-400 line-through">{formatBRL(product.comparePrice)}</p>
            )}
            <p className="text-lg font-bold text-red-600">{formatBRL(product.price)}</p>
          </div>
          <span className={`text-xs px-2 py-1 rounded-lg font-medium ${
            inStock ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-400'
          }`}>
            {inStock ? `${product.stockQty} un.` : 'Esgotado'}
          </span>
        </div>
      </div>
    </Link>
  )
}

// Exporta ProductCard para uso no StoreClient
export { ProductCard }