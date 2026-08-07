'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { Save, Eye, Trash2, Upload, X, Plus, Search } from 'lucide-react'

const TipTapEditor = dynamic(() => import('./tiptap-editor'), { ssr: false })

// ── Templates de conteúdo ─────────────────────────────────────────────────
const TEMPLATES = [
  {
    id: 'informativo',
    icon: '📄',
    label: 'Post Informativo',
    desc: 'Artigo educativo sobre segurança contra incêndio',
    content: `<h2>Introdução</h2><p>Explique o tema principal do artigo e por que é importante para seu leitor...</p><h2>O que é [tema]?</h2><p>Defina claramente o conceito, norma ou equipamento que está explicando...</p><h2>Por que é obrigatório?</h2><p>Explique a legislação vigente e as consequências de não cumprir...</p><h2>Como funciona o processo?</h2><p>Passo a passo do que o cliente precisa fazer ou saber...</p><h2>Conclusão</h2><p>Reforce os pontos principais e chame para ação...</p>`,
  },
  {
    id: 'dica-tecnica',
    icon: '🔥',
    label: 'Dica Técnica',
    desc: 'Solução para um problema comum do cliente',
    content: `<h2>O Problema</h2><p>Descreva a situação que muitos estabelecimentos enfrentam...</p><h2>Por que isso acontece?</h2><p>Explique as causas mais comuns de forma simples e direta...</p><h2>A Solução</h2><p>Apresente de forma clara como resolver o problema...</p><h2>Equipamentos Necessários</h2><p>Liste os materiais ou serviços que podem ser necessários...</p><h2>Quando Chamar um Especialista</h2><p>Indique os casos que exigem um profissional técnico...</p>`,
  },
  {
    id: 'checklist',
    icon: '📋',
    label: 'Checklist',
    desc: 'Lista de verificação para o cliente',
    content: `<h2>Por que fazer este checklist?</h2><p>Explique a importância de verificar esses itens regularmente...</p><h2>Checklist Completo</h2><ul><li><strong>Item 1:</strong> descrição do que verificar</li><li><strong>Item 2:</strong> descrição do que verificar</li><li><strong>Item 3:</strong> descrição do que verificar</li><li><strong>Item 4:</strong> descrição do que verificar</li><li><strong>Item 5:</strong> descrição do que verificar</li></ul><h2>O que fazer se encontrar irregularidades?</h2><p>Oriente o leitor sobre os próximos passos...</p>`,
  },
  {
    id: 'faq',
    icon: '❓',
    label: 'Perguntas & Respostas',
    desc: 'FAQ sobre um tema — gera Schema FAQPage',
    content: `<h2>Perguntas frequentes sobre [tema]</h2><h3>1. Qual a diferença entre AVCB e CLCB?</h3><p>Resposta clara e objetiva para a pergunta...</p><h3>2. Quanto tempo demora para obter o AVCB?</h3><p>Resposta clara e objetiva para a pergunta...</p><h3>3. Quais documentos são necessários?</h3><p>Resposta clara e objetiva para a pergunta...</p><h3>4. Meu estabelecimento precisa de vistoria?</h3><p>Resposta clara e objetiva para a pergunta...</p><h3>5. O que acontece se não tiver AVCB?</h3><p>Resposta clara e objetiva para a pergunta...</p>`,
  },
]

interface Category { id: string; name: string }
interface Tag      { id: string; name: string; slug: string }
interface Product  { id: string; name: string; slug: string; price: number; images: string[] }

interface PostEditorProps {
  postId?: string
  initialData?: {
    title: string; content: string; excerpt: string
    coverImage: string; status: string; categoryId: string
    metaTitle: string; metaDesc: string
    tagIds: string[]; productIds: string[]
  }
}

export default function PostEditor({ postId, initialData }: PostEditorProps) {
  const router = useRouter()

  const [title,       setTitle]       = useState(initialData?.title       || '')
  const [content,     setContent]     = useState(initialData?.content     || '')
  const [excerpt,     setExcerpt]     = useState(initialData?.excerpt     || '')
  const [coverImage,  setCoverImage]  = useState(initialData?.coverImage  || '')
  const [status,      setStatus]      = useState(initialData?.status      || 'RASCUNHO')
  const [categoryId,  setCategoryId]  = useState(initialData?.categoryId  || '')
  const [metaTitle,   setMetaTitle]   = useState(initialData?.metaTitle   || '')
  const [metaDesc,    setMetaDesc]    = useState(initialData?.metaDesc    || '')
  const [tagIds,      setTagIds]      = useState<string[]>(initialData?.tagIds      || [])
  const [productIds,  setProductIds]  = useState<string[]>(initialData?.productIds  || [])

  const [categories,   setCategories]   = useState<Category[]>([])
  const [tags,         setTags]         = useState<Tag[]>([])
  const [allProducts,  setAllProducts]  = useState<Product[]>([])
  const [productSearch, setProductSearch] = useState('')

  const [saving,         setSaving]         = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)
  const [showTemplate,   setShowTemplate]   = useState(!postId)
  const [newTagName,     setNewTagName]     = useState('')
  const [newCatName,     setNewCatName]     = useState('')
  const [activeTab,      setActiveTab]      = useState<'conteudo'|'seo'|'produtos'>('conteudo')

  // Carrega dados auxiliares
  useEffect(() => {
    Promise.all([
      fetch('/api/blog/categories').then(r => r.json()),
      fetch('/api/blog/tags').then(r => r.json()),
      fetch('/api/produtos?pageSize=100&isActive=true').then(r => r.json()),
    ]).then(([cats, tgs, prods]) => {
      setCategories(cats.data || [])
      setTags(tgs.data        || [])
      setAllProducts(prods.data || [])
    })
  }, [])

  const handleImageUpload = useCallback(async (file: File): Promise<string> => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('folder', 'blog')
    const res  = await fetch('/api/upload', { method: 'POST', body: formData })
    const json = await res.json()
    return json.url
  }, [])

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingCover(true)
    try {
      const url = await handleImageUpload(file)
      setCoverImage(url)
    } finally {
      setUploadingCover(false)
    }
  }

  const handleSave = async (forcedStatus?: string) => {
    if (!title.trim()) { alert('Digite o título do post'); return }
    setSaving(true)
    try {
      const payload = {
        title, content, excerpt, coverImage,
        status: forcedStatus || status,
        categoryId: categoryId || null,
        tagIds, productIds, metaTitle, metaDesc,
      }
      const url    = postId ? `/api/blog/${postId}` : '/api/blog'
      const method = postId ? 'PATCH' : 'POST'
      const res    = await fetch(url, {
        method, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error('Erro ao salvar')
      router.push('/admin/blog')
    } catch (err) {
      console.error(err)
      alert('Erro ao salvar o post')
    } finally {
      setSaving(false)
    }
  }

  const createTag = async () => {
    if (!newTagName.trim()) return
    const res  = await fetch('/api/blog/tags', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newTagName }),
    })
    const json = await res.json()
    if (json.data) {
      setTags(prev => [...prev.filter(t => t.id !== json.data.id), json.data])
      setTagIds(prev => [...prev, json.data.id])
      setNewTagName('')
    }
  }

  const createCategory = async () => {
    if (!newCatName.trim()) return
    const res  = await fetch('/api/blog/categories', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newCatName }),
    })
    const json = await res.json()
    if (json.data) {
      setCategories(prev => [...prev, json.data])
      setCategoryId(json.data.id)
      setNewCatName('')
    }
  }

  const filteredProducts = allProducts.filter(p =>
    p.name.toLowerCase().includes(productSearch.toLowerCase())
  )

  // ── Seleção de template ──────────────────────────────────────────────────
  if (showTemplate && !postId) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4">
        <h2 className="text-2xl font-black text-gray-900 mb-2">Escolha um template</h2>
        <p className="text-gray-500 mb-8">Cada template já vem com uma estrutura otimizada para SEO. Você pode editar tudo depois.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {TEMPLATES.map(t => (
            <button key={t.id} type="button"
              onClick={() => { setContent(t.content); setShowTemplate(false) }}
              className="text-left p-5 bg-white border-2 border-gray-100 hover:border-red-500 rounded-2xl transition-all hover:shadow-md group">
              <div className="text-3xl mb-3">{t.icon}</div>
              <div className="font-bold text-gray-900 group-hover:text-red-600 transition-colors">{t.label}</div>
              <div className="text-sm text-gray-500 mt-1">{t.desc}</div>
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setShowTemplate(false)}
          className="mt-6 text-sm text-gray-400 hover:text-gray-600 underline">
          Começar do zero sem template →
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 pb-20">

      {/* Header / Actions */}
      <div className="flex items-center justify-between py-4 mb-6 border-b border-gray-100 sticky top-0 bg-white/95 backdrop-blur-sm z-10">
        <div className="flex items-center gap-3">
          <span className={`text-xs px-3 py-1 rounded-full font-medium ${
            status === 'PUBLICADO' ? 'bg-green-100 text-green-700' :
            status === 'ARQUIVADO' ? 'bg-gray-100 text-gray-600' :
            'bg-yellow-100 text-yellow-700'
          }`}>
            {status === 'PUBLICADO' ? '● Publicado' : status === 'ARQUIVADO' ? '● Arquivado' : '● Rascunho'}
          </span>
          <select value={status} onChange={e => setStatus(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-red-500">
            <option value="RASCUNHO">Rascunho</option>
            <option value="PUBLICADO">Publicado</option>
            <option value="ARQUIVADO">Arquivado</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          {postId && (
            <a href={`/blog/${postId}`} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600">
              <Eye className="w-4 h-4" /> Preview
            </a>
          )}
          <button type="button" onClick={() => handleSave('RASCUNHO')} disabled={saving}
            className="flex items-center gap-1.5 px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-700 disabled:opacity-50">
            <Save className="w-4 h-4" /> Salvar rascunho
          </button>
          <button type="button" onClick={() => handleSave('PUBLICADO')} disabled={saving}
            className="flex items-center gap-1.5 px-5 py-2 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold disabled:opacity-50">
            {saving ? 'Salvando...' : '🚀 Publicar'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Coluna principal */}
        <div className="lg:col-span-2 space-y-4">

          {/* Título */}
          <input value={title} onChange={e => setTitle(e.target.value)}
            placeholder="Título do post..."
            className="w-full text-3xl font-black text-gray-900 border-none outline-none placeholder-gray-300 bg-transparent" />

          {/* Tabs */}
          <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
            {([
              { key: 'conteudo', label: '✏️ Conteúdo' },
              { key: 'seo',      label: '🔍 SEO' },
              { key: 'produtos', label: `🛒 Produtos ${productIds.length > 0 ? `(${productIds.length})` : ''}` },
            ] as const).map(t => (
              <button key={t.key} type="button" onClick={() => setActiveTab(t.key)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === t.key ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}>
                {t.label}
              </button>
            ))}
          </div>

          {/* Aba Conteúdo */}
          {activeTab === 'conteudo' && (
            <TipTapEditor
              content={content}
              onChange={setContent}
              onImageUpload={handleImageUpload}
              placeholder="Comece a escrever seu artigo..."
            />
          )}

          {/* Aba SEO */}
          {activeTab === 'seo' && (
            <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-5">
              <div>
                <h3 className="font-semibold text-gray-900 mb-1 text-sm">Resumo / Excerpt</h3>
                <p className="text-xs text-gray-400 mb-2">Aparece na listagem do blog e como meta description se metaDesc estiver vazio.</p>
                <textarea value={excerpt} onChange={e => setExcerpt(e.target.value)}
                  rows={3} maxLength={300}
                  placeholder="Resumo do post em até 300 caracteres..."
                  className="w-full text-sm border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
                <p className="text-xs text-gray-400 text-right mt-1">{excerpt.length}/300</p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-1 text-sm">Meta Title</h3>
                <p className="text-xs text-gray-400 mb-2">Título que aparece no Google. Ideal: 50–60 caracteres. Deixe vazio para usar o título do post.</p>
                <input value={metaTitle} onChange={e => setMetaTitle(e.target.value)}
                  maxLength={70} placeholder={title || 'Título para o Google...'}
                  className="w-full text-sm border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-red-500" />
                <p className={`text-xs mt-1 text-right ${metaTitle.length > 60 ? 'text-orange-500' : 'text-gray-400'}`}>
                  {metaTitle.length}/60
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-1 text-sm">Meta Description</h3>
                <p className="text-xs text-gray-400 mb-2">Descrição que aparece no Google. Ideal: 120–160 caracteres.</p>
                <textarea value={metaDesc} onChange={e => setMetaDesc(e.target.value)}
                  rows={3} maxLength={200}
                  placeholder={excerpt || 'Descrição para o Google...'}
                  className="w-full text-sm border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
                <p className={`text-xs mt-1 text-right ${metaDesc.length > 160 ? 'text-orange-500' : 'text-gray-400'}`}>
                  {metaDesc.length}/160
                </p>
              </div>

              {/* Preview Google */}
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">Preview no Google</p>
                <p className="text-blue-700 text-base font-medium line-clamp-1">{metaTitle || title || 'Título do post'}</p>
                <p className="text-green-700 text-xs mt-0.5">seusite.com.br/blog/slug-do-post</p>
                <p className="text-gray-600 text-sm mt-1 line-clamp-2">{metaDesc || excerpt || 'Descrição do post aparecerá aqui...'}</p>
              </div>
            </div>
          )}

          {/* Aba Produtos */}
          {activeTab === 'produtos' && (
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-900 mb-1">Produtos vinculados</h3>
              <p className="text-sm text-gray-400 mb-4">
                Os produtos selecionados aparecem no final do post com um CTA direto para a página do produto na loja.
              </p>

              {/* Busca */}
              <div className="relative mb-3">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input value={productSearch} onChange={e => setProductSearch(e.target.value)}
                  placeholder="Buscar produto..."
                  className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500" />
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto">
                {filteredProducts.map(p => {
                  const selected = productIds.includes(p.id)
                  return (
                    <label key={p.id}
                      className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors ${
                        selected ? 'bg-red-50 border border-red-200' : 'hover:bg-gray-50 border border-transparent'
                      }`}>
                      <input type="checkbox" checked={selected}
                        onChange={() => setProductIds(prev =>
                          prev.includes(p.id) ? prev.filter(id => id !== p.id) : [...prev, p.id]
                        )}
                        className="accent-red-600" />
                      {(p.images as string[])[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={(p.images as string[])[0]} alt={p.name} className="w-10 h-10 object-cover rounded-lg" />
                      ) : (
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-lg">🧯</div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{p.name}</p>
                        <p className="text-xs text-gray-400">{p.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                      </div>
                      {selected && <span className="text-red-600 text-xs font-bold">✓</span>}
                    </label>
                  )
                })}
                {filteredProducts.length === 0 && (
                  <p className="text-sm text-gray-400 text-center py-4">Nenhum produto encontrado</p>
                )}
              </div>

              {productIds.length > 0 && (
                <p className="mt-3 text-xs text-green-600 font-medium">
                  ✓ {productIds.length} produto{productIds.length > 1 ? 's' : ''} selecionado{productIds.length > 1 ? 's' : ''} — aparecerão como CTA no post
                </p>
              )}
            </div>
          )}
        </div>

        {/* Sidebar direita */}
        <div className="space-y-4">

          {/* Imagem de capa */}
          <div className="bg-white rounded-2xl border border-gray-100 p-4">
            <h3 className="font-semibold text-gray-900 mb-3 text-sm">Imagem de capa</h3>
            {coverImage ? (
              <div className="relative rounded-xl overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={coverImage} alt="Capa" className="w-full aspect-video object-cover" />
                <button type="button" onClick={() => setCoverImage('')}
                  className="absolute top-2 right-2 w-7 h-7 bg-gray-900/70 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <label className={`flex flex-col items-center justify-center aspect-video border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
                uploadingCover ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-red-400 hover:bg-red-50'
              }`}>
                <input type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} disabled={uploadingCover} />
                <Upload className="w-6 h-6 text-gray-400 mb-2" />
                <span className="text-xs text-gray-400">{uploadingCover ? 'Enviando...' : 'Clique para enviar'}</span>
              </label>
            )}
          </div>

          {/* Categoria */}
          <div className="bg-white rounded-2xl border border-gray-100 p-4">
            <h3 className="font-semibold text-gray-900 mb-3 text-sm">Categoria</h3>
            <select value={categoryId} onChange={e => setCategoryId(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-red-500 mb-3">
              <option value="">Sem categoria</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <div className="flex gap-2">
              <input value={newCatName} onChange={e => setNewCatName(e.target.value)}
                placeholder="Nova categoria..."
                className="flex-1 text-xs border border-gray-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                onKeyDown={e => e.key === 'Enter' && createCategory()} />
              <button type="button" onClick={createCategory}
                className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Tags */}
          <div className="bg-white rounded-2xl border border-gray-100 p-4">
            <h3 className="font-semibold text-gray-900 mb-3 text-sm">Tags</h3>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {tags.map(t => (
                <button key={t.id} type="button"
                  onClick={() => setTagIds(prev => prev.includes(t.id) ? prev.filter(id => id !== t.id) : [...prev, t.id])}
                  className={`text-xs px-2.5 py-1 rounded-full transition-colors ${
                    tagIds.includes(t.id) ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}>
                  {t.name}
                </button>
              ))}
              {tags.length === 0 && <p className="text-xs text-gray-400">Nenhuma tag ainda</p>}
            </div>
            <div className="flex gap-2">
              <input value={newTagName} onChange={e => setNewTagName(e.target.value)}
                placeholder="Nova tag..."
                className="flex-1 text-xs border border-gray-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                onKeyDown={e => e.key === 'Enter' && createTag()} />
              <button type="button" onClick={createTag}
                className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Dicas SEO rápidas */}
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
            <h3 className="font-semibold text-blue-800 mb-2 text-sm">💡 Dicas de SEO</h3>
            <ul className="space-y-1.5 text-xs text-blue-700">
              <li className={title.length >= 40 && title.length <= 65 ? 'text-green-600' : ''}>
                {title.length >= 40 && title.length <= 65 ? '✓' : '○'} Título: 40–65 caracteres ({title.length})
              </li>
              <li className={excerpt.length >= 120 ? 'text-green-600' : ''}>
                {excerpt.length >= 120 ? '✓' : '○'} Resumo: mín. 120 caracteres ({excerpt.length})
              </li>
              <li className={content.split(/\s+/).length >= 300 ? 'text-green-600' : ''}>
                {content.split(/\s+/).length >= 300 ? '✓' : '○'} Conteúdo: mín. 300 palavras ({content.replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean).length})
              </li>
              <li className={!!coverImage ? 'text-green-600' : ''}>
                {coverImage ? '✓' : '○'} Imagem de capa
              </li>
              <li className={!!categoryId ? 'text-green-600' : ''}>
                {categoryId ? '✓' : '○'} Categoria definida
              </li>
              <li className={tagIds.length >= 2 ? 'text-green-600' : ''}>
                {tagIds.length >= 2 ? '✓' : '○'} Pelo menos 2 tags ({tagIds.length})
              </li>
            </ul>
          </div>

          {/* Deletar */}
          {postId && (
            <button type="button"
              onClick={async () => {
                if (!confirm('Excluir este post permanentemente?')) return
                await fetch(`/api/blog/${postId}`, { method: 'DELETE' })
                router.push('/admin/blog')
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-red-200 text-red-600 hover:bg-red-50 rounded-xl text-sm transition-colors">
              <Trash2 className="w-4 h-4" />
              Excluir post
            </button>
          )}
        </div>
      </div>
    </div>
  )
}