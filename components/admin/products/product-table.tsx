'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Search, Plus, Edit, Trash2, Eye, Star, Package } from 'lucide-react'

interface Product {
  id: string
  name: string
  slug: string
  price: number
  comparePrice: number | null
  stockQty: number
  sku: string | null
  isActive: boolean
  isFeatured: boolean
  images: string[]
  category: { id: string; name: string } | null
}

function formatBRL(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function ProductTable() {
  const [products, setProducts] = useState<Product[]>([])
  const [total, setTotal]       = useState(0)
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [filter, setFilter]     = useState<'todos' | 'ativos' | 'inativos' | 'destaque' | 'sem_estoque'>('todos')

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ search, pageSize: '50' })
      if (filter === 'ativos')      params.set('isActive', 'true')
      if (filter === 'inativos')    params.set('isActive', 'false')
      if (filter === 'destaque')    params.set('isFeatured', 'true')

      const res  = await fetch(`/api/produtos?${params}`)
      const data = await res.json()

      let items = data.data || []
      if (filter === 'sem_estoque') items = items.filter((p: Product) => p.stockQty === 0)

      setProducts(items)
      setTotal(filter === 'sem_estoque' ? items.length : (data.total || 0))
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [search, filter])

  useEffect(() => {
    const t = setTimeout(fetchProducts, 300)
    return () => clearTimeout(t)
  }, [fetchProducts])

  async function handleDelete(id: string) {
    if (!confirm('Deseja remover este produto?')) return
    setProducts(prev => prev.filter(p => p.id !== id))
    await fetch(`/api/produtos/${id}`, { method: 'DELETE' })
  }

  async function toggleActive(id: string, current: boolean) {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, isActive: !current } : p))
    await fetch(`/api/produtos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !current }),
    })
  }

  return (
    <div className="space-y-4">

      {/* Filtros rápidos */}
      <div className="flex flex-wrap gap-2">
        {([
          { key: 'todos',       label: 'Todos' },
          { key: 'ativos',      label: '✓ Ativos' },
          { key: 'inativos',    label: '✗ Inativos' },
          { key: 'destaque',    label: '⭐ Destaque' },
          { key: 'sem_estoque', label: '📦 Sem estoque' },
        ] as const).map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
              filter === f.key
                ? 'bg-red-600 text-white border-red-600'
                : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
            }`}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Barra de busca */}
      <div className="bg-white rounded-2xl border border-gray-100 p-3 shadow-sm flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-45">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nome, SKU..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500" />
        </div>
        <Link href="/admin/produtos/novo"
          className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Novo Produto</span>
          <span className="sm:hidden">Novo</span>
        </Link>
      </div>

      {/* Tabela */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <p className="font-semibold text-gray-800 text-sm">
            {total} produto{total !== 1 ? 's' : ''}
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Package className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">Nenhum produto encontrado</p>
            <Link href="/admin/produtos/novo"
              className="mt-2 inline-block text-sm text-red-600 hover:underline">
              Cadastrar primeiro produto →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                <tr>
                  <th className="px-5 py-3 text-left">Produto</th>
                  <th className="px-5 py-3 text-left hidden md:table-cell">Preço</th>
                  <th className="px-5 py-3 text-left hidden md:table-cell">Estoque</th>
                  <th className="px-5 py-3 text-left hidden lg:table-cell">SKU</th>
                  <th className="px-5 py-3 text-center">Status</th>
                  <th className="px-5 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {products.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {/* Thumbnail */}
                        <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden shrink-0 flex items-center justify-center">
                          {p.images[0] ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                          ) : (
                            <Package className="w-5 h-5 text-gray-300" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 flex items-center gap-1">
                            {p.name}
                            {p.isFeatured && <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />}
                          </p>
                          {p.category && (
                            <p className="text-xs text-gray-400">{p.category.name}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell">
                      <p className="font-semibold text-gray-900">{formatBRL(p.price)}</p>
                      {p.comparePrice && (
                        <p className="text-xs text-gray-400 line-through">{formatBRL(p.comparePrice)}</p>
                      )}
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell">
                      <span className={`text-sm font-medium ${
                        p.stockQty === 0 ? 'text-red-600' :
                        p.stockQty <= 5  ? 'text-orange-500' : 'text-gray-700'
                      }`}>
                        {p.stockQty === 0 ? '⚠ Sem estoque' : `${p.stockQty} un.`}
                      </span>
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell text-xs text-gray-400">
                      {p.sku || '—'}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <button onClick={() => toggleActive(p.id, p.isActive)}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                          p.isActive
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                        }`}>
                        {p.isActive ? 'Ativo' : 'Inativo'}
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/loja/${p.slug}`} target="_blank"
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-blue-600 transition-colors"
                          title="Ver na loja">
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link href={`/admin/produtos/${p.id}/editar`}
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-orange-600 transition-colors"
                          title="Editar">
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button onClick={() => handleDelete(p.id)}
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-red-600 transition-colors"
                          title="Remover">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}