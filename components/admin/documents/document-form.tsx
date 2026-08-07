'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface Customer { id: string; name: string; companyName: string | null }
interface Project { id: string; name: string; projectNumber: string }

interface DocumentFormProps {
  initialData?: Record<string, unknown>
  documentId?: string
  preselectedCustomerId?: string
  preselectedProjectId?: string
}

function toDateInput(value: unknown): string {
  if (!value) return ''
  return new Date(value as string).toISOString().split('T')[0]
}

// ✅ Alinhado com enum DocumentType do prisma/schema.prisma
const documentTypes = [
  { value: 'AVCB',                label: 'AVCB — Auto de Vistoria do Corpo de Bombeiros' },
  { value: 'CLCB',                label: 'CLCB — Certificado de Licença do Corpo de Bombeiros' },
  { value: 'ALVARA',              label: 'Alvará de Funcionamento' },
  { value: 'PROJETO_TECNICO',     label: 'Projeto Técnico' },
  { value: 'LAUDO',               label: 'Laudo Técnico' },
  { value: 'ART_RRT',             label: 'ART / RRT — Anotação de Responsabilidade Técnica' },
  { value: 'CERTIFICADO_BRIGADA', label: 'Certificado de Brigada de Incêndio' },
  { value: 'NOTA_FISCAL',         label: 'Nota Fiscal' },
  { value: 'CONTRATO',            label: 'Contrato' },
  { value: 'OUTROS',              label: 'Outros' },
]

export default function DocumentForm({
  initialData,
  documentId,
  preselectedCustomerId,
  preselectedProjectId,
}: DocumentFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [customers, setCustomers] = useState<Customer[]>([])
  const [projects, setProjects] = useState<Project[]>([])

  const [form, setForm] = useState({
    name:           (initialData?.name       as string) || '',
    type:           (initialData?.type       as string) || 'AVCB',
    protocol:       (initialData?.protocol   as string) || '',   // ✅ era "number"
    customerId:     (initialData?.customerId as string) || preselectedCustomerId || '',
    projectId:      (initialData?.projectId  as string) || preselectedProjectId  || '',
    issueDate:      toDateInput(initialData?.issueDate),
    expirationDate: toDateInput(initialData?.expirationDate),
    // ❌ removidos: issuingBody, responsible, notes — não existem no schema
  })

  useEffect(() => {
    fetch('/api/clientes?pageSize=100')
      .then(r => r.json())
      .then(d => setCustomers(d.data || []))
  }, [])

  useEffect(() => {
    if (!form.customerId) { setProjects([]); return }
    fetch(`/api/projetos?customerId=${form.customerId}&view=list&pageSize=100`)
      .then(r => r.json())
      .then(d => setProjects(d.data || []))
  }, [form.customerId])

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const url    = documentId ? `/api/documentos/${documentId}` : '/api/documentos'
      const method = documentId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name:           form.name,
          type:           form.type,
          protocol:       form.protocol || null,
          customerId:     form.customerId,
          projectId:      form.projectId || null,
          issueDate:      form.issueDate || null,
          expirationDate: form.expirationDate || null,
        }),
      })

      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Erro ao salvar'); return }

      router.push('/admin/documentos')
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
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4">Dados do Documento</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <div className="md:col-span-2">
            <label className={labelClass}>Nome / Descrição *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className={inputClass}
              placeholder="Ex: AVCB — Empresa XYZ 2026"
            />
          </div>

          <div>
            <label className={labelClass}>Tipo *</label>
            <select name="type" value={form.type} onChange={handleChange} required className={inputClass}>
              {documentTypes.map(t => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Número / Protocolo</label>
            <input
              name="protocol"
              value={form.protocol}
              onChange={handleChange}
              className={inputClass}
              placeholder="Nº do protocolo ou documento"
            />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>Cliente *</label>
            <select name="customerId" value={form.customerId} onChange={handleChange} required className={inputClass}>
              <option value="">Selecione o cliente</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}{c.companyName ? ` — ${c.companyName}` : ''}
                </option>
              ))}
            </select>
          </div>

          {projects.length > 0 && (
            <div className="md:col-span-2">
              <label className={labelClass}>Vincular a Projeto (opcional)</label>
              <select name="projectId" value={form.projectId} onChange={handleChange} className={inputClass}>
                <option value="">Sem projeto vinculado</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.projectNumber} — {p.name}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className={labelClass}>Data de Emissão</label>
            <input
              type="date"
              name="issueDate"
              value={form.issueDate}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Data de Vencimento ⚠</label>
            <input
              type="date"
              name="expirationDate"
              value={form.expirationDate}
              onChange={handleChange}
              className={inputClass}
            />
            <p className="text-xs text-gray-400 mt-1">Alertas automáticos serão enviados próximo ao vencimento</p>
          </div>

        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      <div className="flex gap-3 justify-end">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-5 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors disabled:opacity-50"
        >
          {loading ? 'Salvando...' : documentId ? 'Salvar Alterações' : 'Cadastrar Documento'}
        </button>
      </div>
    </form>
  )
}