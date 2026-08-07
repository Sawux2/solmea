'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { Search, Package } from 'lucide-react'

interface Product {
  id: string
  name: string
  slug: string
  price: number
  comparePrice: number | null
  shortDesc: string | null
  images: string[]
  stockQty: number
  isFeatured: boolean
  category: { id: string; name: string } | null
}

interface Props {
  products: Product[]
  categories: { id: string; name: string }[]
}

function formatBRL(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function calcDiscount(price: number, compare: number) {
  return Math.round(((compare - price) / compare) * 100)
}

export default function StoreClient({ products, categories }: Props) {
  const [search, setSearch]     = useState('')
  const [activeCategory, setActiveCategory] = useState('')

  const filtered = useMemo(() => {
    return products.filter(p => {
      const matchSearch = !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.shortDesc?.toLowerCase().includes(search.toLowerCase()))
      const matchCat = !activeCategory || p.category?.id === activeCategory
      return matchSearch && matchCat
    })
  }, [products, search, activeCategory])

  return (
    <div>
      {/* Header da seção */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-xl font-bold text-gray-900">
          Todos os Produtos
          <span className="ml-2 text-sm font-normal text-gray-400">({filtered.length})</span>
        </h2>

        {/* Busca */}
        <div className="relative max-w-xs w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar produtos..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
          />
        </div>
      </div>

      {/* Filtro de categorias */}
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setActiveCategory('')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
              activeCategory === ''
                ? 'bg-red-600 text-white border-red-600 shadow-sm'
                : 'bg-white text-gray-600 border-gray-200 hover:border-red-300 hover:text-red-600'
            }`}>
            Todos
          </button>
          {categories.map(c => (
            <button
              key={c.id}
              onClick={() => setActiveCategory(activeCategory === c.id ? '' : c.id)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                activeCategory === c.id
                  ? 'bg-red-600 text-white border-red-600 shadow-sm'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-red-300 hover:text-red-600'
              }`}>
              {c.name}
            </button>
          ))}
        </div>
      )}

      {/* Grid de produtos */}
      {filtered.length === 0 ? (
        <div className="text-center py-24 text-gray-400">
          <Package className="w-14 h-14 mx-auto mb-4 opacity-20" />
          <p className="text-lg font-medium text-gray-500">
            {search ? `Nenhum produto encontrado para "${search}"` : 'Nenhum produto disponível'}
          </p>
          {search && (
            <button onClick={() => setSearch('')} className="mt-2 text-sm text-red-600 hover:underline">
              Limpar busca →
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filtered.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  )
}

function ProductCard({ product }: { product: Product }) {
  const discount = product.comparePrice ? calcDiscount(product.price, product.comparePrice) : 0
  const inStock  = product.stockQty > 0

  return (
    <Link href={`/loja/${product.slug}`}
      className="group bg-white rounded-2xl border border-gray-100 overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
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
          {product.isFeatured && (
            <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-0.5 rounded-full shadow">⭐</span>
          )}
          {!inStock && (
            <span className="bg-gray-700 text-white text-xs font-medium px-2 py-0.5 rounded-full">Esgotado</span>
          )}
        </div>
        {product.category && (
          <div className="absolute bottom-2 right-2">
            <span className="text-xs bg-black bg-opacity-50 text-white px-2 py-0.5 rounded-full backdrop-blur-sm">
              {product.category.name}
            </span>
          </div>
        )}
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