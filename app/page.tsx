import { getSettings } from '@/lib/settings'
import PublicHeaderServer from '@/components/public-header-server'
import { db } from '@/lib/db'
import Link from 'next/link'
import type { Metadata } from 'next'

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  const name = s.company_tradename || s.company_name
  return {
    title: `${name} — AVCB, CLCB, Extintores e Segurança contra Incêndio`,
    description: `${name} oferece AVCB, CLCB, recarga de extintores, projetos técnicos, treinamento de brigada e muito mais. Atendemos SP e região.`,
    openGraph: {
      title: `${name} — Segurança contra Incêndio`,
      description: 'Especialistas em AVCB, CLCB, extintores e projetos de segurança.',
      type: 'website',
    },
  }
}

// ── Serviços agrupados por categoria ──────────────────────────────────────
const servicosCategorias = [
  {
    categoria: 'Documentação & Regularização',
    icon: '📋',
    cor: 'from-blue-600 to-blue-800',
    servicos: [
      'AVCB — Auto de Vistoria do Corpo de Bombeiros',
      'CLCB — Certificado de Licença do Corpo de Bombeiros',
      'Alvará de Funcionamento',
      'Aprovação de Plantas e Projetos',
      'Auto Regularização',
      'Pesquisa de Viabilidade Técnica',
      'AVS — Auto Vistoria de Segurança',
    ],
  },
  {
    categoria: 'Projetos Técnicos',
    icon: '📐',
    cor: 'from-red-600 to-red-800',
    servicos: [
      'Elaboração e Aprovação de Projetos',
      'Projeto Técnico de Incêndio',
      'SPDA — Para-Raios',
      'Projeto de Instalação de Gás GLP',
      'Projeto Caldeira',
      'Instalações de Segurança',
    ],
  },
  {
    categoria: 'Extintores & Equipamentos',
    icon: '🧯',
    cor: 'from-orange-600 to-red-700',
    servicos: [
      'Recarga de Extintores',
      'Venda de Extintores',
      'Materiais para Prevenção contra Incêndio',
      'Pré Vistoria',
      'Laudo Técnico para Captação de Vistoria',
    ],
  },
  {
    categoria: 'Treinamento & Brigada',
    icon: '🚒',
    cor: 'from-yellow-600 to-orange-600',
    servicos: [
      'Treinamento de Brigada de Incêndio',
      'Atestado de Brigada de Incêndio',
      'Plano de Abandono de Edificação',
      'Certificado de Acessibilidade',
    ],
  },
  {
    categoria: 'Saúde & Segurança do Trabalho',
    icon: '⚕️',
    cor: 'from-green-600 to-green-800',
    servicos: [
      'PPRA — Programa de Prevenção de Riscos Ambientais',
      'PCMSO — Programa de Controle Médico de Saúde',
      'PPP — Perfil Profissiográfico Previdenciário',
      'ASO — Atestado de Saúde Ocupacional',
      'eSocial',
      'CIPA',
      'Medicina do Trabalho',
      'ART — Anotação de Responsabilidade Técnica',
    ],
  },
  {
    categoria: 'Licenças Sanitárias',
    icon: '🏥',
    cor: 'from-purple-600 to-purple-800',
    servicos: [
      'CMVS — Cadastro Municipal de Vigilância Sanitária',
      'Assessoria em Saúde e Segurança do Trabalho',
    ],
  },
]

const faqs = [
  {
    q: 'Qual o prazo para obter o AVCB?',
    a: 'O prazo varia conforme a complexidade do imóvel e a demanda do Corpo de Bombeiros, geralmente entre 30 e 90 dias. Nossa equipe agiliza todo o processo de documentação e vistoria.',
  },
  {
    q: 'Meu extintor precisa de recarga. Como funciona?',
    a: 'Entre em contato conosco pelo WhatsApp. Retiramos o extintor, realizamos a recarga e teste hidrostático quando necessário, e devolvemos com lacre e certificado em dia.',
  },
  {
    q: 'A empresa atende fora de São Paulo?',
    a: 'Sim! Atendemos toda a Grande São Paulo e interior. Para regiões mais distantes, entre em contato para verificarmos a disponibilidade.',
  },
  {
    q: 'O que é o CLCB e quando é necessário?',
    a: 'O CLCB é para edificações de baixo risco com até 750m². É uma alternativa simplificada ao AVCB, com processo mais rápido e menos burocrático. Nossa equipe avalia qual certificado se aplica ao seu imóvel.',
  },
  {
    q: 'Como funciona o treinamento de brigada?',
    a: 'Realizamos treinamentos teóricos e práticos com simulações de evacuação, uso de extintores e primeiros socorros. Ao final, emitimos o atestado de brigada para toda a equipe treinada.',
  },
  {
    q: 'Vocês fazem vistorias preventivas?',
    a: 'Sim. A pré-vistoria identifica pendências antes da vistoria oficial do Corpo de Bombeiros, evitando reprovações e economizando tempo e dinheiro.',
  },
]

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  )
}

export default async function LandingPage() {
  const [settings, stats, produtosDestaque] = await Promise.all([
    getSettings(),
    Promise.all([
      db.customer.count(),
      db.project.count(),
      db.document.count({ where: { type: 'AVCB' } }),
    ]).then(([clientes, projetos, avcbs]) => ({ clientes, projetos, avcbs })),
    db.product.findMany({
      where:   { isActive: true, isFeatured: true },
      orderBy: { createdAt: 'desc' },
      take:    4,
      select:  { id: true, name: true, slug: true, price: true, comparePrice: true, images: true, stockQty: true },
    }),
  ])

  const companyName  = settings.company_tradename || settings.company_name
  const phone        = settings.company_phone
  const whatsapp     = settings.company_whatsapp || settings.company_phone
  const email        = settings.company_email
  const logoUrl      = settings.company_logo_url || null
  const instagram    = settings.social_instagram
  const facebook     = settings.social_facebook
  const whatsappNum  = whatsapp?.replace(/\D/g, '') || ''
  const addressFull  = [
    settings.company_address_street,
    settings.company_address_number,
    settings.company_address_neighborhood,
    settings.company_address_city,
    settings.company_address_state,
    settings.company_address_zip,
  ].filter(Boolean).join(', ')

  const waUrl = (msg: string) =>
    `https://wa.me/55${whatsappNum}?text=${encodeURIComponent(msg)}`

  // ── Schema.org LocalBusiness ──────────────────────────────────────────
  const schemaOrg = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: companyName,
    description: 'Especialistas em AVCB, CLCB, extintores, projetos técnicos e segurança contra incêndio.',
    url: process.env.NEXTAUTH_URL || '',
    telephone: phone || '',
    email: email || '',
    address: {
      '@type': 'PostalAddress',
      streetAddress:   [settings.company_address_street, settings.company_address_number].filter(Boolean).join(', '),
      addressLocality: settings.company_address_city    || 'São Paulo',
      addressRegion:   settings.company_address_state   || 'SP',
      postalCode:      settings.company_address_zip     || '',
      addressCountry:  'BR',
    },
    openingHours: 'Mo-Fr 08:00-18:00',
    sameAs: [
      instagram ? `https://instagram.com/${instagram.replace('@', '')}` : '',
      facebook  ? (facebook.startsWith('http') ? facebook : `https://facebook.com/${facebook}`) : '',
    ].filter(Boolean),
  }

  return (
    <>
      {/* Schema.org */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaOrg) }}
      />

      <div className="min-h-screen bg-white">

        {/* ── HEADER ──────────────────────────────────────────────────── */}
        <PublicHeaderServer />

        {/* ── HERO ────────────────────────────────────────────────────── */}
        <section className="relative min-h-screen flex items-center bg-gradient-to-br from-gray-950 via-red-950 to-gray-900 text-white overflow-hidden pt-16">

          {/* Padrão geométrico de fundo */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-20 right-20 w-72 h-72 border border-red-500 rounded-full" />
            <div className="absolute top-40 right-40 w-48 h-48 border border-red-400 rounded-full" />
            <div className="absolute bottom-20 left-10 w-56 h-56 border border-gray-500 rounded-full" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 border border-red-800 rounded-full opacity-30" />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

              {/* Texto */}
              <div>
                <div className="inline-flex items-center gap-2 bg-red-600/20 border border-red-500/30 rounded-full px-4 py-1.5 mb-6">
                  <span className="text-red-400 text-sm font-medium">🔥 Especialistas em Segurança contra Incêndio</span>
                </div>

                <h1 className="text-4xl md:text-5xl lg:text-6xl font-black leading-tight mb-6 tracking-tight">
                  Sua empresa<br />
                  <span className="text-red-400">protegida</span> e<br />
                  <span className="text-red-400">regularizada</span>
                </h1>

                <p className="text-gray-300 text-lg md:text-xl leading-relaxed mb-8 max-w-lg">
                  AVCB, CLCB, extintores, projetos técnicos e muito mais.
                  Atendemos SP e região com agilidade e qualidade certificada.
                </p>

                <div className="flex flex-col sm:flex-row gap-4">
                  {whatsappNum && (
                    <a href={waUrl('Olá! Gostaria de solicitar um orçamento gratuito.')}
                      target="_blank" rel="noopener noreferrer"
                      className="flex items-center justify-center gap-3 bg-green-500 hover:bg-green-600 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all hover:scale-105 shadow-lg shadow-green-900/30">
                      <WhatsAppIcon className="w-6 h-6" />
                      Orçamento Grátis
                    </a>
                  )}
                  <a href="#servicos"
                    className="flex items-center justify-center gap-2 border-2 border-white/30 hover:border-white/60 text-white px-8 py-4 rounded-xl font-bold text-lg transition-colors">
                    Ver Serviços ↓
                  </a>
                </div>

                {/* Selos rápidos */}
                <div className="flex flex-wrap gap-4 mt-8 pt-8 border-t border-white/10">
                  {['✓ CREA Credenciado', '✓ Certificado INMETRO', '✓ Corpo de Bombeiros', '✓ Atendimento SP'].map(s => (
                    <span key={s} className="text-xs text-gray-400">{s}</span>
                  ))}
                </div>
              </div>

              {/* Cards de stats */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  { value: stats.clientes > 0 ? `${stats.clientes}+` : '500+', label: 'Clientes atendidos',  icon: '👥' },
                  { value: stats.projetos > 0 ? `${stats.projetos}+` : '300+', label: 'Projetos entregues',  icon: '📋' },
                  { value: stats.avcbs > 0    ? `${stats.avcbs}+`    : '200+', label: 'AVCBs emitidos',      icon: '🏢' },
                  { value: '20+',                                                label: 'Anos de experiência', icon: '⭐' },
                ].map(({ value, label, icon }) => (
                  <div key={label}
                    className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-5 hover:bg-white/10 transition-colors">
                    <div className="text-3xl mb-2">{icon}</div>
                    <div className="text-3xl font-black text-white mb-1">{value}</div>
                    <div className="text-sm text-gray-400">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── SERVIÇOS ────────────────────────────────────────────────── */}
        <section id="servicos" className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

            <div className="text-center mb-12">
              <span className="text-red-600 font-semibold text-sm uppercase tracking-widest">O que fazemos</span>
              <h2 className="text-3xl md:text-4xl font-black text-gray-900 mt-2 mb-4">
                Soluções completas em segurança
              </h2>
              <p className="text-gray-500 max-w-2xl mx-auto">
                Da regularização documental ao treinamento de equipes — cuidamos de tudo para sua empresa
                estar em conformidade com as normas do Corpo de Bombeiros e órgãos reguladores.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {servicosCategorias.map(cat => (
                <div key={cat.categoria}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all hover:-translate-y-1 overflow-hidden">
                  <div className={`bg-gradient-to-r ${cat.cor} p-5 text-white`}>
                    <div className="text-3xl mb-2">{cat.icon}</div>
                    <h3 className="font-bold text-lg leading-tight">{cat.categoria}</h3>
                  </div>
                  <div className="p-5">
                    <ul className="space-y-2">
                      {cat.servicos.map(s => (
                        <li key={s} className="flex items-start gap-2 text-sm text-gray-600">
                          <span className="text-green-500 mt-0.5 shrink-0">✓</span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA serviços */}
            {whatsappNum && (
              <div className="text-center mt-12">
                <p className="text-gray-500 mb-4">Não encontrou o que precisa? Fale com nossa equipe!</p>
                <a href={waUrl('Olá! Gostaria de saber mais sobre os serviços disponíveis.')}
                  target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-xl font-bold transition-colors">
                  <WhatsAppIcon className="w-5 h-5" />
                  Falar com especialista
                </a>
              </div>
            )}
          </div>
        </section>

        {/* ── SOBRE ───────────────────────────────────────────────────── */}
        <section id="sobre" className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

              {/* Texto */}
              <div>
                <span className="text-red-600 font-semibold text-sm uppercase tracking-widest">Quem somos</span>
                <h2 className="text-3xl md:text-4xl font-black text-gray-900 mt-2 mb-6">
                  20 anos protegendo<br />empresas e vidas
                </h2>
                <div className="space-y-4 text-gray-600 leading-relaxed">
                  <p>
                    A <strong className="text-gray-900">{companyName}</strong> é uma empresa especializada
                    em segurança contra incêndio, com mais de 20 anos de experiência atendendo
                    condomínios, comércios, indústrias e prestadores de serviços em São Paulo e região.
                  </p>
                  <p>
                    Nossa equipe técnica é formada por engenheiros, técnicos certificados e
                    profissionais com registro no CREA, garantindo projetos e documentações
                    em total conformidade com as normas do Corpo de Bombeiros e ABNT.
                  </p>
                  <p>
                    Do AVCB ao treinamento de brigada, cuidamos de todo o processo para que
                    sua empresa esteja regularizada e segura — sem burocracia e sem dor de cabeça.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-8">
                  {[
                    { icon: '🏆', label: 'Qualidade certificada' },
                    { icon: '⚡', label: 'Agilidade no processo' },
                    { icon: '🤝', label: 'Atendimento personalizado' },
                    { icon: '📍', label: 'SP e Grande SP' },
                  ].map(({ icon, label }) => (
                    <div key={label} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                      <span className="text-2xl">{icon}</span>
                      <span className="text-sm font-medium text-gray-700">{label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Visual */}
              <div className="relative">
                <div className="bg-gradient-to-br from-red-600 to-red-800 rounded-3xl p-8 text-white">
                  <div className="text-6xl mb-6 text-center">🔥</div>
                  <h3 className="text-xl font-bold text-center mb-6">Por que nos escolher?</h3>
                  <div className="space-y-4">
                    {[
                      { num: '01', text: 'Atendimento completo: do projeto à aprovação' },
                      { num: '02', text: 'Equipe técnica com CREA e certificações' },
                      { num: '03', text: 'Prazos cumpridos com transparência' },
                      { num: '04', text: 'Suporte pós-serviço garantido' },
                      { num: '05', text: 'Preço justo e orçamento sem surpresas' },
                    ].map(({ num, text }) => (
                      <div key={num} className="flex items-start gap-3">
                        <span className="text-red-300 font-black text-lg shrink-0">{num}</span>
                        <span className="text-red-100 text-sm leading-relaxed">{text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>


        {/* ── PRODUTOS EM DESTAQUE ────────────────────────────────────── */}
        {produtosDestaque.length > 0 && (
          <section id="loja" className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                <div>
                  <span className="text-red-600 font-semibold text-sm uppercase tracking-widest">Nossa Loja</span>
                  <h2 className="text-3xl md:text-4xl font-black text-gray-900 mt-2">
                    Produtos em Destaque
                  </h2>
                  <p className="text-gray-500 mt-2">
                    Equipamentos certificados com entrega rápida para SP e região.
                  </p>
                </div>
                <Link href="/loja"
                  className="shrink-0 flex items-center gap-2 border-2 border-red-600 text-red-600 hover:bg-red-50 px-6 py-3 rounded-xl font-bold transition-colors">
                  Ver todos os produtos →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {produtosDestaque.map(p => {
                  const discount   = p.comparePrice ? Math.round(((p.comparePrice - p.price) / p.comparePrice) * 100) : 0
                  const inStock    = p.stockQty > 0
                  const formatBRL  = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

                  return (
                    <Link key={p.id} href={`/loja/${p.slug}`}
                      className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all">
                      {/* Imagem */}
                      <div className="relative aspect-square bg-gray-50 overflow-hidden">
                        {(p.images as string[])[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={(p.images as string[])[0]} alt={p.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-5xl">🧯</div>
                        )}
                        <div className="absolute top-2 left-2 flex flex-col gap-1">
                          {discount > 0 && (
                            <span className="bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">-{discount}%</span>
                          )}
                          {!inStock && (
                            <span className="bg-gray-700 text-white text-xs px-2 py-0.5 rounded-full">Esgotado</span>
                          )}
                        </div>
                      </div>
                      {/* Info */}
                      <div className="p-4">
                        <p className="font-semibold text-gray-900 text-sm line-clamp-2 mb-2">{p.name}</p>
                        <div className="flex items-end justify-between">
                          <div>
                            {p.comparePrice && (
                              <p className="text-xs text-gray-400 line-through">{formatBRL(p.comparePrice)}</p>
                            )}
                            <p className="text-lg font-black text-red-600">{formatBRL(p.price)}</p>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-lg font-medium ${
                            inStock ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-400'
                          }`}>
                            {inStock ? 'Em estoque' : 'Esgotado'}
                          </span>
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>

              {/* CTA ir para loja */}
              <div className="mt-10 text-center">
                <div className="inline-flex flex-col sm:flex-row items-center gap-4 bg-red-50 border border-red-100 rounded-2xl px-8 py-6">
                  <div className="text-left">
                    <p className="font-bold text-gray-900">Precisa de equipamentos?</p>
                    <p className="text-sm text-gray-500">Compre online com segurança ou solicite por WhatsApp.</p>
                  </div>
                  <div className="flex gap-3 shrink-0">
                    <Link href="/loja"
                      className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold text-sm transition-colors">
                      Ir para a Loja
                    </Link>
                    {whatsappNum && (
                      <a href={waUrl('Olá! Gostaria de comprar equipamentos de segurança.')}
                        target="_blank" rel="noopener noreferrer"
                        className="px-5 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl font-semibold text-sm transition-colors flex items-center gap-1.5">
                        <WhatsAppIcon className="w-4 h-4" />
                        WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              </div>

            </div>
          </section>
        )}

        {/* ── FAQ ─────────────────────────────────────────────────────── */}
        <section id="faq" className="py-20 bg-gray-50">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <span className="text-red-600 font-semibold text-sm uppercase tracking-widest">Dúvidas frequentes</span>
              <h2 className="text-3xl md:text-4xl font-black text-gray-900 mt-2">
                Perguntas & Respostas
              </h2>
            </div>

            <div className="space-y-4">
              {faqs.map((faq, i) => (
                <details key={i}
                  className="group bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <summary className="flex items-center justify-between p-5 cursor-pointer list-none hover:bg-gray-50 transition-colors">
                    <span className="font-semibold text-gray-900 pr-4">{faq.q}</span>
                    <span className="shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-red-100 text-red-600 text-sm font-bold group-open:rotate-45 transition-transform">+</span>
                  </summary>
                  <div className="px-5 pb-5 text-gray-600 leading-relaxed border-t border-gray-50 pt-4">
                    {faq.a}
                  </div>
                </details>
              ))}
            </div>

            {whatsappNum && (
              <div className="text-center mt-10">
                <p className="text-gray-500 mb-4">Ainda tem dúvidas?</p>
                <a href={waUrl('Olá! Tenho uma dúvida sobre os serviços.')}
                  target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-xl font-semibold transition-colors">
                  <WhatsAppIcon className="w-5 h-5" />
                  Perguntar no WhatsApp
                </a>
              </div>
            )}
          </div>
        </section>

        {/* ── CONTATO ─────────────────────────────────────────────────── */}
        <section id="contato" className="py-20 bg-gray-900 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <span className="text-red-400 font-semibold text-sm uppercase tracking-widest">Fale conosco</span>
              <h2 className="text-3xl md:text-4xl font-black mt-2">Entre em contato</h2>
              <p className="text-gray-400 mt-3">Atendemos de segunda a sexta, das 8h às 18h</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              {[
                {
                  icon: '📞',
                  label: 'Telefone',
                  value: phone,
                  href:  phone ? `tel:${phone.replace(/\D/g,'')}` : null,
                },
                {
                  icon: '✉️',
                  label: 'Email',
                  value: email,
                  href:  email ? `mailto:${email}` : null,
                },
                {
                  icon: '📍',
                  label: 'Endereço',
                  value: addressFull || 'São Paulo, SP',
                  href:  addressFull ? `https://maps.google.com/?q=${encodeURIComponent(addressFull)}` : null,
                },
              ].filter(c => c.value).map(card => (
                <div key={card.label}
                  className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center hover:bg-white/10 transition-colors">
                  <div className="text-4xl mb-3">{card.icon}</div>
                  <p className="text-gray-400 text-xs uppercase tracking-wide mb-2">{card.label}</p>
                  {card.href ? (
                    <a href={card.href} target={card.label === 'Endereço' ? '_blank' : undefined}
                      rel="noopener noreferrer"
                      className="text-white font-semibold hover:text-red-400 transition-colors text-sm">
                      {card.value}
                    </a>
                  ) : (
                    <p className="text-white font-semibold text-sm">{card.value}</p>
                  )}
                </div>
              ))}
            </div>

            {/* CTA WhatsApp destaque */}
            {whatsappNum && (
              <div className="bg-green-600 rounded-3xl p-8 md:p-12 text-center">
                <h3 className="text-2xl md:text-3xl font-black mb-3">
                  Pronto para regularizar sua empresa?
                </h3>
                <p className="text-green-100 mb-6 text-lg">
                  Solicite um orçamento gratuito agora mesmo — respondemos em minutos!
                </p>
                <a href={waUrl('Olá! Gostaria de solicitar um orçamento gratuito.')}
                  target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 bg-white text-green-700 hover:bg-green-50 px-8 py-4 rounded-xl font-black text-lg transition-colors shadow-lg">
                  <WhatsAppIcon className="w-6 h-6" />
                  Solicitar Orçamento Grátis
                </a>
              </div>
            )}
          </div>
        </section>

        {/* ── FOOTER ──────────────────────────────────────────────────── */}
        <footer className="bg-gray-950 text-gray-500 py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg">
                  <span style={{ color: '#CC2200' }}>Extin</span>
                  <span style={{ color: '#6B7280' }}>Auto</span>
                </span>
                <span className="text-xs">— Especialistas em Segurança contra Incêndio</span>
              </div>
              <div className="flex items-center gap-4 text-xs">
                {instagram && (
                  <a href={`https://instagram.com/${instagram.replace('@','')}`}
                    target="_blank" rel="noopener noreferrer"
                    className="hover:text-white transition-colors">Instagram</a>
                )}
                {facebook && (
                  <a href={facebook.startsWith('http') ? facebook : `https://facebook.com/${facebook}`}
                    target="_blank" rel="noopener noreferrer"
                    className="hover:text-white transition-colors">Facebook</a>
                )}
                <Link href="/loja" className="hover:text-white transition-colors">Loja</Link>
                <Link href="/admin/dashboard" className="hover:text-white transition-colors">Admin</Link>
              </div>
            </div>
            <div className="border-t border-gray-800 mt-6 pt-6 text-center text-xs">
              © {new Date().getFullYear()} {companyName}. Todos os direitos reservados.
              <span className="mx-2">·</span>
              Empresa com mais de 20 anos no mercado
            </div>
          </div>
        </footer>

        {/* WhatsApp flutuante */}
        {whatsappNum && (
          <a href={waUrl('Olá! Vim pelo site e gostaria de mais informações.')}
            target="_blank" rel="noopener noreferrer"
            className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-green-500 hover:bg-green-600 text-white rounded-full shadow-lg hover:shadow-xl flex items-center justify-center transition-all hover:scale-110 group"
            title="Falar no WhatsApp">
            <WhatsAppIcon className="w-7 h-7" />
            <span className="absolute right-16 bg-gray-900 text-white text-xs px-3 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              Falar no WhatsApp
            </span>
          </a>
        )}
      </div>
    </>
  )
}