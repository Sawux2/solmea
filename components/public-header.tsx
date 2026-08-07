'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Phone, ShoppingCart } from 'lucide-react'
import dynamic from 'next/dynamic'

const CartCount = dynamic(() => import('@/app/(loja)/loja/cart-count'), { ssr: false })

interface PublicHeaderProps {
  phone?:       string
  whatsapp?:    string
  logoUrl?:     string
  companyName?: string
  showCart?:    boolean
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  )
}

export default function PublicHeader({
  phone, whatsapp, logoUrl, companyName = 'ExtinAuto', showCart = false,
}: PublicHeaderProps) {
  const pathname    = usePathname()
  const whatsappNum = (whatsapp || phone || '').replace(/\D/g, '')
  const waUrl       = `https://wa.me/55${whatsappNum}?text=${encodeURIComponent('Olá! Gostaria de solicitar um orçamento.')}`

  const navLinks = [
    { href: '/#servicos', label: 'Serviços'  },
    { href: '/#sobre',    label: 'Sobre'     },
    { href: '/blog',      label: 'Blog'      },
    { href: '/#faq',      label: 'FAQ'       },
    { href: '/#contato',  label: 'Contato'   },
  ]

  const isActive = (href: string) => {
    if (href === '/blog') return pathname.startsWith('/blog')
    if (href === '/loja') return pathname.startsWith('/loja')
    return false
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt={companyName} className="h-9 w-auto" />
            ) : (
              <>
                <div className="w-8 h-8 shrink-0">
                  <svg viewBox="0 0 32 32" fill="none" className="w-full h-full">
                    <rect width="32" height="32" rx="7" fill="#CC2200"/>
                    <path d="M16 4c0 0-7 5-7 11a7 7 0 0014 0c0-3-2-5-2-5s0 3-2 4c0 0 0-4-2-6 0 0 0 4-2 4C16 11 16 4 16 4z" fill="white"/>
                  </svg>
                </div>
                <span className="font-extrabold text-xl tracking-tight">
                  <span style={{ color: '#CC2200' }}>Extin</span>
                  <span style={{ color: '#1A2744' }}>Auto</span>
                </span>
              </>
            )}
          </Link>

          {/* Nav desktop */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map(({ href, label }) => (
              <Link key={href} href={href}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive(href)
                    ? 'text-red-600 bg-red-50'
                    : 'text-gray-600 hover:text-red-600 hover:bg-gray-50'
                }`}>
                {label}
              </Link>
            ))}
          </nav>

          {/* Ações à direita */}
          <div className="flex items-center gap-2 shrink-0">

            {/* Telefone — só desktop */}
            {phone && (
              <a href={`tel:${phone.replace(/\D/g,'')}`}
                className="hidden xl:flex items-center gap-1.5 text-sm text-gray-600 hover:text-red-600 transition-colors">
                <Phone className="w-4 h-4" />
                <span className="font-medium">{phone}</span>
              </a>
            )}

            {/* Carrinho — só em páginas da loja */}
            {showCart && (
              <Link href="/loja/carrinho"
                className="relative p-2 rounded-xl hover:bg-gray-100 text-gray-600 hover:text-red-600 transition-colors">
                <ShoppingCart className="w-5 h-5" />
                <CartCount />
              </Link>
            )}

            {/* WhatsApp */}
            {whatsappNum && (
              <a href={waUrl} target="_blank" rel="noopener noreferrer"
                className="hidden sm:flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors">
                <WhatsAppIcon className="w-4 h-4" />
                <span className="hidden md:inline">WhatsApp</span>
              </a>
            )}

            {/* Loja — se não estiver na loja */}
            {!pathname.startsWith('/loja') && (
              <Link href="/loja"
                className="flex items-center gap-1.5 border-2 border-red-600 text-red-600 hover:bg-red-50 px-3 py-2 rounded-xl text-sm font-semibold transition-colors">
                <ShoppingCart className="w-4 h-4" />
                <span className="hidden sm:inline">Loja</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}