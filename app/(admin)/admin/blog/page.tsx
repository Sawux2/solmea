'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Plus, Search, Edit, Trash2, Eye } from 'lucide-react'

interface Post {
  id: string; title: string; slug: string; status: string
  readingTime: number | null; publishedAt: string | null; createdAt: string
  category: { name: string } | null
  tags: { tag: { name: string } }[]
}

const statusLabel: Record<string, { label: string; cls: string }> = {
  PUBLICADO: { label: 'Publicado', cls: 'bg-green-100 text-green-700' },
  RASCUNHO:  { label: 'Rascunho',  cls: 'bg-yellow-100 text-yellow-700' },
  ARQUIVADO: { label: 'Arquivado', cls: 'bg-gray-100 text-gray-600' },
}

export default function AdminBlogPage() {
  const [posts,        setPosts]        = useState<Post[]>([])
  const [total,        setTotal]        = useState(0)
  const [loading,      setLoading]      = useState(true)
  const [search,       setSearch]       = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const fetchPosts = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ search, status: statusFilter, pageSize: '50' })
    const res    = await fetch(`/api/blog?${params}`)
    const json   = await res.json()
    setPosts(json.data  || [])
    setTotal(json.total || 0)
    setLoading(false)
  }, [search, statusFilter])

  useEffect(() => {
    const t = setTimeout(fetchPosts, 300)
    return () => clearTimeout(t)
  }, [fetchPosts])

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir este post permanentemente?')) return
    setPosts(prev => prev.filter(p => p.id !== id))
    await fetch(`/api/blog/${id}`, { method: 'DELETE' })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Blog</h1>
          <p className="text-sm text-gray-500 mt-1">{total} post{total !== 1 ? 's' : ''} no total</p>
        </div>
        <Link href="/admin/blog/novo"
          className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl transition-colors">
          <Plus className="w-4 h-4" /> Novo Post
        </Link>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-2xl border border-gray-100 p-3 shadow-sm flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Buscar posts..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500" />
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
          {[
            { key: '',          label: 'Todos' },
            { key: 'PUBLICADO', label: '✓ Publicados' },
            { key: 'RASCUNHO',  label: '● Rascunhos' },
            { key: 'ARQUIVADO', label: '○ Arquivados' },
          ].map(f => (
            <button key={f.key} onClick={() => setStatusFilter(f.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                statusFilter === f.key ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500'
              }`}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lista */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-400 text-sm mb-3">Nenhum post encontrado</p>
            <Link href="/admin/blog/novo"
              className="text-sm text-red-600 hover:underline">Criar primeiro post →</Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {posts.map(post => {
              const s = statusLabel[post.status] || statusLabel.RASCUNHO
              return (
                <div key={post.id} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.cls}`}>{s.label}</span>
                      {post.category && (
                        <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">{post.category.name}</span>
                      )}
                      {post.readingTime && (
                        <span className="text-xs text-gray-400">⏱ {post.readingTime} min</span>
                      )}
                    </div>
                    <p className="font-semibold text-gray-900 truncate">{post.title}</p>
                    <div className="flex items-center gap-3 mt-1">
                      {post.tags.slice(0, 3).map(({ tag }) => (
                        <span key={tag.name} className="text-xs text-gray-400">#{tag.name}</span>
                      ))}
                      <span className="text-xs text-gray-300">
                        {post.publishedAt
                          ? `Publicado em ${new Date(post.publishedAt).toLocaleDateString('pt-BR')}`
                          : `Criado em ${new Date(post.createdAt).toLocaleDateString('pt-BR')}`
                        }
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {post.status === 'PUBLICADO' && (
                      <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer"
                        className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-blue-600 transition-colors">
                        <Eye className="w-4 h-4" />
                      </a>
                    )}
                    <Link href={`/admin/blog/${post.id}/editar`}
                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-orange-600 transition-colors">
                      <Edit className="w-4 h-4" />
                    </Link>
                    <button onClick={() => handleDelete(post.id)}
                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-red-600 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}