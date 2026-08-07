'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, MessageCircle, Shield, Package, Truck, Award } from 'lucide-react'
import AddToCartButton from './add-to-cart-button'

interface Product {
  id: string
  name: string
  slug: string
  price: number
  comparePrice: number | null
  description: string | null
  shortDesc: string | null
  images: string[]
  stockQty: number
  sku: string | null
  weight: number | null
  isFeatured: boolean
  category: { id: string; name: string } | null
}

interface Props {
  product: Product
  whatsappNum: string
  companyName: string
}

function formatBRL(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function ProductPageClient({ product, whatsappNum, companyName }: Props) {
  const [activeImg, setActiveImg] = useState(0)
  const inStock  = product.stockQty > 0
  const discount = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0

  const whatsappMsg = encodeURIComponent(
    `Olá, ${companyName}! Tenho interesse no produto: *${product.name}* (${formatBRL(product.price)}). Podem me ajudar?`
  )

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
        <Link href="/loja" className="flex items-center gap-1 hover:text-red-600 transition-colors">
          <ChevronLeft className="w-4 h-4" /> Loja
        </Link>
        {product.category && <><span>/</span><span>{product.category.name}</span></>}
        <span>/</span>
        <span className="text-gray-600 line-clamp-1">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

        {/* Galeria */}
        <div className="space-y-3">
          <div className="aspect-square rounded-2xl overflow-hidden bg-gray-50 border border-gray-100">
            {product.images[activeImg] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.images[activeImg]} alt={product.name}
                className="w-full h-full object-contain p-4" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Package className="w-20 h-20 text-gray-200" />
              </div>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2 flex-wrap">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                    activeImg === i ? 'border-red-500' : 'border-gray-200 hover:border-gray-300'
                  }`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-5">

          <div className="flex flex-wrap gap-2">
            {product.category && (
              <span className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full">{product.category.name}</span>
            )}
            {product.isFeatured && (
              <span className="text-xs bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full font-medium">⭐ Destaque</span>
            )}
            {!inStock && (
              <span className="text-xs bg-red-100 text-red-600 px-3 py-1 rounded-full font-medium">Esgotado</span>
            )}
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900 leading-tight">{product.name}</h1>
            {product.shortDesc && <p className="text-gray-500 mt-2">{product.shortDesc}</p>}
          </div>

          <div className="bg-gray-50 rounded-2xl p-4">
            {product.comparePrice && (
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm text-gray-400 line-through">{formatBRL(product.comparePrice)}</span>
                <span className="text-xs bg-red-600 text-white px-2 py-0.5 rounded-full font-bold">-{discount}% OFF</span>
              </div>
            )}
            <p className="text-3xl font-bold text-red-600">{formatBRL(product.price)}</p>
            <p className="text-xs text-gray-400 mt-1">ou em até 12x no cartão</p>
          </div>

          {/* Botões de ação */}
          <div className="flex flex-col gap-3">
            {/* WhatsApp */}
            {whatsappNum && (
              <a href={`https://wa.me/55${whatsappNum}?text=${whatsappMsg}`}
                target="_blank" rel="noopener noreferrer"
                className={`flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-white transition-colors ${
                  inStock ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-300 cursor-not-allowed pointer-events-none'
                }`}>
                <MessageCircle className="w-5 h-5" />
                {inStock ? 'Comprar via WhatsApp' : 'Produto Esgotado'}
              </a>
            )}

            {/* Adicionar ao Carrinho — componente conectado ao context */}
            <AddToCartButton product={{
              id:       product.id,
              name:     product.name,
              slug:     product.slug,
              price:    product.price,
              images:   product.images,
              stockQty: product.stockQty,
            }} />
          </div>

          {/* Selos */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            {[
              { icon: Shield, label: 'Produto certificado' },
              { icon: Truck,  label: 'Entrega rápida' },
              { icon: Award,  label: 'Garantia inclusa' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center text-center gap-1.5 p-3 rounded-xl bg-gray-50">
                <Icon className="w-5 h-5 text-red-600" />
                <span className="text-xs text-gray-500 leading-tight">{label}</span>
              </div>
            ))}
          </div>

          {/* Detalhes técnicos */}
          {(product.sku || product.weight || product.stockQty > 0) && (
            <div className="border border-gray-100 rounded-xl overflow-hidden">
              <div className="bg-gray-50 px-4 py-2 border-b border-gray-100">
                <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Detalhes</p>
              </div>
              <div className="divide-y divide-gray-50">
                {product.sku && (
                  <div className="flex justify-between px-4 py-2.5 text-sm">
                    <span className="text-gray-500">SKU</span>
                    <span className="font-medium text-gray-800">{product.sku}</span>
                  </div>
                )}
                {product.weight && (
                  <div className="flex justify-between px-4 py-2.5 text-sm">
                    <span className="text-gray-500">Peso</span>
                    <span className="font-medium text-gray-800">{product.weight} kg</span>
                  </div>
                )}
                <div className="flex justify-between px-4 py-2.5 text-sm">
                  <span className="text-gray-500">Disponibilidade</span>
                  <span className={`font-medium ${inStock ? 'text-green-600' : 'text-red-500'}`}>
                    {inStock ? `${product.stockQty} em estoque` : 'Esgotado'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {product.description && (
        <div className="mt-12 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Descrição do Produto</h2>
          <div className="prose prose-sm max-w-none text-gray-600 whitespace-pre-wrap">
            {product.description}
          </div>
        </div>
      )}
    </div>
  )
}