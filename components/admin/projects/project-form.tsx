'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface Customer { id: string; name: string; companyName: string | null }
interface User { id: string; name: string | null }

interface ProjectFormProps {
  initialData?: Record<string, unknown>
  projectId?: string
  preselectedCustomerId?: string
  preselectedQuoteId?: string
}

const projectTypes = [
  { value: 'AVCB', label: 'AVCB' },
  { value: 'CLCB', label: 'CLCB' },
  { value: 'BRIGADA_INCENDIO', label: 'Brigada de Incêndio' },
  { value: 'ALVARA_FUNCIONAMENTO', label: 'Alvará de Funcionamento' },
  { value: 'PROJETO_SPDA', label: 'Projeto SPDA' },
  { value: 'PROJETO_HIDRAULICO', label: 'Projeto Hidráulico' },
  { value: 'PROJETO_TECNICO', label: 'Projeto Técnico' },
  { value: 'SINALIZACAO', label: 'Sinalização' },
  { value: 'RECARGA_EXTINTOR', label: 'Recarga de Extintor' },
  { value: 'VENDA_EXTINTOR', label: 'Venda de Extintor' },
  { value: 'OUTROS', label: 'Outros' },
]

export default function ProjectForm({ initialData, projectId, preselectedCustomerId }: ProjectFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [customers, setCustomers] = useState<Customer[]>([])
  const [users, setUsers] = useState<User[]>([])

// ✅ Converte Date ou string para yyyy-mm-dd
function toDateInput(value: unknown): string {
  if (!value) return ''
  return new Date(value as string).toISOString().split('T')[0]
}

const [form, setForm] = useState({
  name: (initialData?.name as string) || '',
  customerId: (initialData?.customerId as string) || preselectedCustomerId || '',
  type: (initialData?.type as string) || 'OUTROS',
  status: (initialData?.status as string) || 'BACKLOG',
  responsibleId: (initialData?.responsibleId as string) || '',
  startDate: toDateInput(initialData?.startDate),
  deadline: toDateInput(initialData?.deadline),
  description: (initialData?.description as string) || '',
  serviceAddress: (initialData?.serviceAddress as string) || '',
  internalNotes: (initialData?.internalNotes as string) || '',
})

  useEffect(() => {
    fetch('/api/clientes?pageSize=100')
      .then(r => r.json())
      .then(d => setCustomers(d.data || []))

    fetch('/api/usuarios')
      .then(r => r.json())
      .then(d => setUsers(d.data || []))
  }, [])

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const url = projectId ? `/api/projetos/${projectId}` : '/api/projetos'
      const method = projectId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Erro ao salvar'); return }

      router.push('/admin/projetos')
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

      {/* Dados principais */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4">Dados do Projeto</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className={labelClass}>Nome do Projeto *</label>
            <input name="name" value={form.name} onChange={handleChange} required className={inputClass} placeholder="Ex: AVCB - Empresa XYZ" />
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
          <div>
            <label className={labelClass}>Tipo *</label>
            <select name="type" value={form.type} onChange={handleChange} required className={inputClass}>
              {projectTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Status</label>
            <select name="status" value={form.status} onChange={handleChange} className={inputClass}>
              <option value="BACKLOG">Backlog</option>
              <option value="EM_ANDAMENTO">Em Andamento</option>
              <option value="AGUARDANDO_CLIENTE">Aguardando Cliente</option>
              <option value="EM_REVISAO">Em Revisão</option>
              <option value="CONCLUIDO">Concluído</option>
              <option value="CANCELADO">Cancelado</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Responsável</label>
            <select name="responsibleId" value={form.responsibleId} onChange={handleChange} className={inputClass}>
              <option value="">Selecione o responsável</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Endereço do Serviço</label>
            <input name="serviceAddress" value={form.serviceAddress} onChange={handleChange} className={inputClass} placeholder="Local onde o serviço será executado" />
          </div>
          <div>
            <label className={labelClass}>Data de Início</label>
            <input type="date" name="startDate" value={form.startDate} onChange={handleChange} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Prazo Final</label>
            <input type="date" name="deadline" value={form.deadline} onChange={handleChange} className={inputClass} />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Descrição</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={3} className={inputClass} placeholder="Descrição detalhada do projeto..." />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Notas Internas</label>
            <textarea name="internalNotes" value={form.internalNotes} onChange={handleChange} rows={2} className={inputClass} placeholder="Anotações da equipe (não visível ao cliente)..." />
          </div>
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
          {loading ? 'Salvando...' : projectId ? 'Salvar Alterações' : 'Criar Projeto'}
        </button>
      </div>
    </form>
  )
}