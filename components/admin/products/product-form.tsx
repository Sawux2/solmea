'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { ImagePlus, X, Link as LinkIcon, Upload, Loader2 } from 'lucide-react'

interface ProductFormProps {
  initialData?: Record<string, unknown>
  productId?: string
}

export default function ProductForm({ initialData, productId }: ProductFormProps) {
  const router  = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading]         = useState(false)
  const [error, setError]             = useState('')
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null)
  const [urlInput, setUrlInput]       = useState('')
  const [showUrlInput, setShowUrlInput] = useState(false)

  const [form, setForm] = useState({
    name:         (initialData?.name         as string)   || '',
    shortDesc:    (initialData?.shortDesc    as string)   || '',
    description:  (initialData?.description  as string)   || '',
    price:        String(initialData?.price  as number    || ''),
    comparePrice: String(initialData?.comparePrice as number || ''),
    costPrice:    String(initialData?.costPrice    as number || ''),
    stockQty:     String(initialData?.stockQty     as number || '0'),
    sku:          (initialData?.sku          as string)   || '',
    weight:       String(initialData?.weight as number    || ''),
    isActive:     (initialData?.isActive     as boolean)  ?? true,
    isFeatured:   (initialData?.isFeatured   as boolean)  ?? false,
    images:       (initialData?.images       as string[]) || [],
  })

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value, type } = e.target
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }))
  }

  // ── Upload de arquivo ──
  async function handleFileUpload(files: FileList | null) {
    if (!files || files.length === 0) return
    const idx = form.images.length
    setUploadingIdx(idx)

    for (const file of Array.from(files)) {
      const fd = new FormData()
      fd.append('file', file)

      try {
        const res  = await fetch('/api/upload', { method: 'POST', body: fd })
        const data = await res.json()
        if (res.ok && data.url) {
          setForm(prev => ({ ...prev, images: [...prev.images, data.url] }))
        } else {
          setError(data.error || 'Erro no upload')
        }
      } catch {
        setError('Erro de conexão no upload')
      }
    }
    setUploadingIdx(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  // ── Adicionar por URL ──
  function handleAddUrl() {
    const url = urlInput.trim()
    if (!url) return
    if (!url.startsWith('http')) { setError('URL inválida'); return }
    setForm(prev => ({ ...prev, images: [...prev.images, url] }))
    setUrlInput('')
    setShowUrlInput(false)
  }

  function handleRemoveImage(idx: number) {
    setForm(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== idx) }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.price || parseFloat(form.price) <= 0) {
      setError('Informe um preço válido')
      return
    }
    setLoading(true)
    setError('')

    try {
      const url    = productId ? `/api/produtos/${productId}` : '/api/produtos'
      const method = productId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          comparePrice: form.comparePrice || null,
          costPrice:    form.costPrice    || null,
          weight:       form.weight       || null,
          sku:          form.sku          || null,
        }),
      })

      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Erro ao salvar'); return }

      router.push('/admin/produtos')
      router.refresh()
    } catch {
      setError('Erro de conexão')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
  const labelClass = "block text-xs font-medium text-gray-600 mb-1"

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      {/* Informações básicas */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4">Informações do Produto</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <div className="md:col-span-2">
            <label className={labelClass}>Nome do Produto *</label>
            <input name="name" value={form.name} onChange={handleChange} required
              className={inputClass} placeholder="Ex: Extintor de Pó Químico 4kg ABC" />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>Descrição Curta (aparece na listagem)</label>
            <input name="shortDesc" value={form.shortDesc} onChange={handleChange}
              className={inputClass} placeholder="Ex: Ideal para residências e escritórios" />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>Descrição Completa</label>
            <textarea name="description" value={form.description} onChange={handleChange}
              rows={4} className={inputClass}
              placeholder="Descrição detalhada, especificações técnicas, modo de uso..." />
          </div>

          <div>
            <label className={labelClass}>SKU / Código</label>
            <input name="sku" value={form.sku} onChange={handleChange}
              className={inputClass} placeholder="EXT-PQ-4KG" />
          </div>

          <div>
            <label className={labelClass}>Peso (kg)</label>
            <input type="number" name="weight" value={form.weight} onChange={handleChange}
              min="0" step="0.1" className={inputClass} placeholder="4.5" />
          </div>

        </div>
      </div>

      {/* Preços e estoque */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4">Preços e Estoque</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

          <div>
            <label className={labelClass}>Preço de Venda *</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">R$</span>
              <input type="number" name="price" value={form.price} onChange={handleChange}
                required min="0.01" step="0.01" className={`${inputClass} pl-8`} placeholder="0,00" />
            </div>
          </div>

          <div>
            <label className={labelClass}>Preço Original (riscado)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">R$</span>
              <input type="number" name="comparePrice" value={form.comparePrice} onChange={handleChange}
                min="0" step="0.01" className={`${inputClass} pl-8`} placeholder="0,00" />
            </div>
          </div>

          <div>
            <label className={labelClass}>Custo (interno)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">R$</span>
              <input type="number" name="costPrice" value={form.costPrice} onChange={handleChange}
                min="0" step="0.01" className={`${inputClass} pl-8`} placeholder="0,00" />
            </div>
          </div>

          <div>
            <label className={labelClass}>Estoque (unid.)</label>
            <input type="number" name="stockQty" value={form.stockQty} onChange={handleChange}
              min="0" step="1" className={inputClass} placeholder="0" />
          </div>

        </div>

        {form.price && form.costPrice && parseFloat(form.costPrice) > 0 && (
          <div className="mt-3 text-xs text-gray-500 bg-green-50 rounded-lg px-3 py-2">
            Margem:{' '}
            <span className="font-semibold text-green-600">
              {(((parseFloat(form.price) - parseFloat(form.costPrice)) / parseFloat(form.price)) * 100).toFixed(1)}%
            </span>
            {' '}· Lucro unitário:{' '}
            <span className="font-semibold text-green-600">
              R$ {(parseFloat(form.price) - parseFloat(form.costPrice)).toFixed(2)}
            </span>
          </div>
        )}
      </div>

      {/* Imagens */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800">Imagens</h3>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => { setShowUrlInput(v => !v); setError('') }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                showUrlInput ? 'bg-gray-100 border-gray-300 text-gray-700' : 'border-gray-200 text-gray-500 hover:border-gray-300'
              }`}>
              <LinkIcon className="w-3.5 h-3.5" />
              URL
            </button>
            <button type="button" onClick={() => fileRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-gray-200 text-gray-500 hover:border-red-400 hover:text-red-600 transition-colors">
              <Upload className="w-3.5 h-3.5" />
              Upload
            </button>
          </div>
        </div>

        {/* Input URL */}
        {showUrlInput && (
          <div className="flex gap-2 mb-4">
            <input
              value={urlInput}
              onChange={e => setUrlInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddUrl())}
              placeholder="https://exemplo.com/imagem.jpg"
              className={`${inputClass} flex-1`}
            />
            <button type="button" onClick={handleAddUrl}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg transition-colors">
              Adicionar
            </button>
          </div>
        )}

        {/* Input file (oculto) */}
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={e => handleFileUpload(e.target.files)}
        />

        {/* Grade de imagens */}
        <div className="flex flex-wrap gap-3">
          {form.images.map((img, i) => (
            <div key={i} className="relative w-24 h-24 rounded-xl overflow-hidden border border-gray-200 group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} alt="" className="w-full h-full object-cover" />
              {i === 0 && (
                <span className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs text-center py-0.5">
                  Principal
                </span>
              )}
              <button type="button" onClick={() => handleRemoveImage(i)}
                className="absolute top-1 right-1 w-5 h-5 bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}

          {/* Placeholder de upload em progresso */}
          {uploadingIdx !== null && (
            <div className="w-24 h-24 rounded-xl border-2 border-dashed border-red-300 flex items-center justify-center bg-red-50">
              <Loader2 className="w-6 h-6 text-red-500 animate-spin" />
            </div>
          )}

          {/* Botão adicionar */}
          <button type="button" onClick={() => fileRef.current?.click()}
            className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-1 text-gray-400 hover:border-red-400 hover:text-red-500 transition-colors">
            <ImagePlus className="w-6 h-6" />
            <span className="text-xs">Adicionar</span>
          </button>
        </div>

        <p className="text-xs text-gray-400 mt-3">
          A primeira imagem será a principal. Arraste para reordenar. Máx 5MB por imagem (JPG, PNG, WebP).
        </p>
      </div>

      {/* Status */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4">Configurações</h3>
        <div className="flex flex-col gap-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" name="isActive" checked={form.isActive}
              onChange={handleChange} className="w-4 h-4 accent-red-600" />
            <div>
              <p className="text-sm font-medium text-gray-800">Produto ativo</p>
              <p className="text-xs text-gray-400">Aparece na loja e pode ser comprado</p>
            </div>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" name="isFeatured" checked={form.isFeatured}
              onChange={handleChange} className="w-4 h-4 accent-red-600" />
            <div>
              <p className="text-sm font-medium text-gray-800">Produto em destaque ⭐</p>
              <p className="text-xs text-gray-400">Aparece na seção de destaques da loja</p>
            </div>
          </label>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      <div className="flex gap-3 justify-end">
        <button type="button" onClick={() => router.back()}
          className="px-5 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
          Cancelar
        </button>
        <button type="submit" disabled={loading}
          className="px-6 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors disabled:opacity-50">
          {loading ? 'Salvando...' : productId ? 'Salvar Alterações' : 'Cadastrar Produto'}
        </button>
      </div>
    </form>
  )
}