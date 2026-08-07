import type { Metadata } from 'next'
import Link from 'next/link'
import { ShoppingCart, Phone } from 'lucide-react'
import { getSettings } from '@/lib/settings'
import { CartProvider } from './cart-context'
import CartCount from './cart-count'

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  return {
    title: `Loja | ${s.company_tradename || s.company_name} — Equipamentos de Segurança`,
    description: 'Extintores, equipamentos de segurança contra incêndio e muito mais.',
  }
}

function BicolorName({ companyName, size = 'md' }: { companyName: string; size?: 'sm' | 'md' }) {
  const textSize = size === 'sm' ? 'text-base' : 'text-xl'
  if (companyName.toLowerCase().includes('extin') && companyName.toLowerCase().includes('auto')) {
    const idx = companyName.toLowerCase().indexOf('auto')
    return (
      <span className={`font-extrabold ${textSize} tracking-tight leading-none`}>
        <span style={{ color: '#CC2200' }}>{companyName.slice(0, idx)}</span>
        <span style={{ color: '#1A2744' }}>{companyName.slice(idx)}</span>
      </span>
    )
  }
  const mid = Math.ceil(companyName.length / 2)
  return (
    <span className={`font-extrabold ${textSize} tracking-tight leading-none`}>
      <span style={{ color: '#CC2200' }}>{companyName.slice(0, mid)}</span>
      <span style={{ color: '#1A2744' }}>{companyName.slice(mid)}</span>
    </span>
  )
}

function BrandLogo({ logoUrl, companyName, size = 'md' }: {
  logoUrl: string | null; companyName: string; size?: 'sm' | 'md'
}) {
  return (
    <div className="flex items-center gap-2">
      {logoUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt={companyName} className={size === 'sm' ? 'h-7 w-auto object-contain' : 'h-9 w-auto object-contain'} />
      )}
      {!logoUrl && (
        <div className={`${size === 'sm' ? 'w-7 h-7' : 'w-9 h-9'}`}>
          <svg viewBox="0 0 36 36" fill="none" className="w-full h-full">
            <rect width="36" height="36" rx="8" fill="#CC2200"/>
            <path d="M18 6c0 0-8 6-8 13a8 8 0 0016 0c0-3-2-5-2-5s0 3-2 4c0 0 0-4-2-6 0 0 0 4-2 4C18 14 18 6 18 6z" fill="white"/>
          </svg>
        </div>
      )}
      <BicolorName companyName={companyName} size={size} />
    </div>
  )
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  )
}

export default async function LojaLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings()
  const companyName = s.company_tradename || s.company_name
  const phone       = s.company_phone
  const whatsapp    = s.company_whatsapp || s.company_phone
  const email       = s.company_email
  const address     = [s.company_address_street, s.company_address_number, s.company_address_city, s.company_address_state].filter(Boolean).join(', ')
  const logoUrl     = s.company_logo_url || null
  const instagram   = s.social_instagram
  const facebook    = s.social_facebook
  const whatsappNum = whatsapp.replace(/\D/g, '')

  return (
    <CartProvider>
      <div className="min-h-screen bg-gray-50 flex flex-col">


        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">

              <Link href="/">
                <BrandLogo logoUrl={logoUrl} companyName={companyName} size="md" />
              </Link>

              <nav className="hidden md:flex items-center gap-6 text-sm">
                <Link href="/loja" className="text-gray-600 hover:text-red-600 transition-colors font-medium">Produtos</Link>
                <Link href="/#servicos" className="text-gray-600 hover:text-red-600 transition-colors font-medium">Serviços</Link>
                <Link href="/#contato" className="text-gray-600 hover:text-red-600 transition-colors font-medium">Contato</Link>
              </nav>

              <div className="flex items-center gap-2">
                {phone && (
                  <a href={`tel:${phone.replace(/\D/g, '')}`}
                    className="hidden lg:flex items-center gap-1.5 text-sm text-gray-600 hover:text-red-600 transition-colors">
                    <Phone className="w-4 h-4" /><span>{phone}</span>
                  </a>
                )}

                {/* Carrinho com contador */}
                <Link href="/loja/carrinho" className="relative p-2 rounded-lg hover:bg-gray-100 text-gray-600 hover:text-red-600 transition-colors">
                  <ShoppingCart className="w-5 h-5" />
                  <CartCount />
                </Link>

                {whatsappNum && (
                  <a href={`https://wa.me/55${whatsappNum}`} target="_blank" rel="noopener noreferrer"
                    className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-green-500 hover:bg-green-600 text-white text-sm font-medium rounded-lg transition-colors">
                    <WhatsAppIcon className="w-4 h-4" />
                    <span className="hidden lg:inline">WhatsApp</span>
                  </a>
                )}
                <Link href="/admin/dashboard"
                  className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors">
                  Admin
                </Link>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1">{children}</main>
        

        {/* Footer */}
        <footer className="bg-gray-900 text-gray-400 py-12 mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
              <div className="md:col-span-2">
                <div className="mb-4">
                  <BrandLogo logoUrl={logoUrl} companyName={companyName} size="sm" />
                </div>
                <p className="text-sm leading-relaxed mb-4">
                  Especialistas em segurança contra incêndio. AVCB, CLCB, extintores, brigada e muito mais.
                </p>
                <div className="flex gap-3 mt-4">
                  {instagram && (
                    <a href={`https://instagram.com/${instagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer"
                      className="text-gray-500 hover:text-pink-400 transition-colors text-xs border border-gray-700 px-3 py-1.5 rounded-lg">
                      📸 Instagram
                    </a>
                  )}
                  {facebook && (
                    <a href={facebook.startsWith('http') ? facebook : `https://facebook.com/${facebook}`} target="_blank" rel="noopener noreferrer"
                      className="text-gray-500 hover:text-blue-400 transition-colors text-xs border border-gray-700 px-3 py-1.5 rounded-lg">
                      👍 Facebook
                    </a>
                  )}
                </div>
              </div>
              <div>
                <p className="font-semibold text-white mb-4 text-sm">Links rápidos</p>
                <div className="flex flex-col gap-2.5 text-sm">
                  <Link href="/loja" className="hover:text-white transition-colors">🛒 Loja</Link>
                  <Link href="/loja/carrinho" className="hover:text-white transition-colors">🛒 Carrinho</Link>
                  <Link href="/#servicos" className="hover:text-white transition-colors">🔧 Serviços</Link>
                  <Link href="/#contato" className="hover:text-white transition-colors">📞 Contato</Link>
                </div>
              </div>
              <div>
                <p className="font-semibold text-white mb-4 text-sm">Contato</p>
                <div className="flex flex-col gap-2.5 text-sm">
                  {phone   && <a href={`tel:${phone.replace(/\D/g,'')}`} className="hover:text-white transition-colors">📞 {phone}</a>}
                  {email   && <a href={`mailto:${email}`} className="hover:text-white transition-colors">📧 {email}</a>}
                  {address && <span>📍 {address}</span>}
                  {whatsappNum && (
                    <a href={`https://wa.me/55${whatsappNum}`} target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-green-400 hover:text-green-300 transition-colors font-medium">
                      <WhatsAppIcon className="w-4 h-4" /> Falar no WhatsApp
                    </a>
                  )}
                </div>
              </div>
            </div>
            <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <span>© {new Date().getFullYear()} {companyName}. Todos os direitos reservados.</span>
              <span className="text-gray-600">Empresa fundada há mais de 20 anos · Dados atualizados em tempo real</span>
            </div>
          </div>
        </footer>

        {/* WhatsApp flutuante */}
        {whatsappNum && (
          <a href={`https://wa.me/55${whatsappNum}?text=${encodeURIComponent('Olá! Vim da loja online e gostaria de ajuda.')}`}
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
    </CartProvider>
  )
}