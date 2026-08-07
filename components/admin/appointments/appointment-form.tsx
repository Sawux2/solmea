'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface Customer    { id: string; name: string; companyName: string | null }
interface Project     { id: string; name: string; projectNumber: string }
interface Responsible { id: string; name: string }

interface AppointmentFormProps {
  initialData?: Record<string, unknown>
  appointmentId?: string
  preselectedCustomerId?: string
  preselectedProjectId?: string
}

const appointmentTypes = [
  { value: 'VISTORIA',     label: '🔍 Vistoria' },
  { value: 'INSTALACAO',   label: '🔧 Instalação' },
  { value: 'TREINAMENTO',  label: '📚 Treinamento de Brigada' },
  { value: 'REUNIAO',      label: '🤝 Reunião' },
  { value: 'ENTREGA',      label: '📦 Entrega' },
  { value: 'OUTROS',       label: '📋 Outros' },
]

const appointmentStatuses = [
  { value: 'AGENDADO',     label: 'Agendado' },
  { value: 'CONFIRMADO',   label: 'Confirmado' },
  { value: 'EM_ANDAMENTO', label: 'Em Andamento' },
  { value: 'CONCLUIDO',    label: 'Concluído' },
  { value: 'CANCELADO',    label: 'Cancelado' },
  { value: 'REMARCADO',    label: 'Remarcado' },
]

function toDateTimeInput(value: unknown): string {
  if (!value) return ''
  const d = new Date(value as string)
  const offset = d.getTimezoneOffset()
  const local = new Date(d.getTime() - offset * 60000)
  return local.toISOString().slice(0, 16)
}

export default function AppointmentForm({
  initialData,
  appointmentId,
  preselectedCustomerId,
  preselectedProjectId,
}: AppointmentFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [customers, setCustomers]       = useState<Customer[]>([])
  const [projects, setProjects]         = useState<Project[]>([])
  const [responsibles, setResponsibles] = useState<Responsible[]>([])

  const [form, setForm] = useState({
    customerId:      (initialData?.customerId    as string) || preselectedCustomerId || '',
    projectId:       (initialData?.projectId     as string) || preselectedProjectId  || '',
    responsibleId:   (initialData?.responsibleId as string) || '',
    type:            (initialData?.type          as string) || 'VISTORIA',
    status:          (initialData?.status        as string) || 'AGENDADO',
    scheduledAt:     toDateTimeInput(initialData?.scheduledAt),
    durationMinutes: String((initialData?.durationMinutes as number) || 60),
    address:         (initialData?.address as string) || '',
    notes:           (initialData?.notes   as string) || '',
  })

  useEffect(() => {
    fetch('/api/clientes?pageSize=100')
      .then(r => r.json())
      .then(d => setCustomers(d.data || []))

    fetch('/api/usuarios')
      .then(r => r.json())
      .then(d => setResponsibles(d.data || []))
  }, [])

  useEffect(() => {
    if (!form.customerId) { setProjects([]); return }
    fetch(`/api/projetos?customerId=${form.customerId}&view=list&pageSize=100`)
      .then(r => r.json())
      .then(d => setProjects(d.data || []))
  }, [form.customerId])

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.scheduledAt) { setError('Data e hora são obrigatórios'); return }
    setLoading(true)
    setError('')

    try {
      const url    = appointmentId ? `/api/agendamentos/${appointmentId}` : '/api/agendamentos'
      const method = appointmentId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId:      form.customerId,
          projectId:       form.projectId       || null,
          responsibleId:   form.responsibleId   || null,
          type:            form.type,
          status:          form.status,
          scheduledAt:     form.scheduledAt,
          durationMinutes: form.durationMinutes,
          address:         form.address         || null,
          notes:           form.notes           || null,
        }),
      })

      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Erro ao salvar'); return }

      router.push('/admin/agenda')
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
        <h3 className="font-semibold text-gray-800 mb-4">Dados do Agendamento</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* Tipo */}
          <div>
            <label className={labelClass}>Tipo *</label>
            <select name="type" value={form.type} onChange={handleChange} required className={inputClass}>
              {appointmentTypes.map(t => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div>
            <label className={labelClass}>Status</label>
            <select name="status" value={form.status} onChange={handleChange} className={inputClass}>
              {appointmentStatuses.map(s => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>

          {/* Data e hora */}
          <div>
            <label className={labelClass}>Data e Hora *</label>
            <input
              type="datetime-local"
              name="scheduledAt"
              value={form.scheduledAt}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>

          {/* Duração */}
          <div>
            <label className={labelClass}>Duração (minutos)</label>
            <select name="durationMinutes" value={form.durationMinutes} onChange={handleChange} className={inputClass}>
              <option value="30">30 min</option>
              <option value="60">1 hora</option>
              <option value="90">1h30</option>
              <option value="120">2 horas</option>
              <option value="180">3 horas</option>
              <option value="240">4 horas</option>
              <option value="480">Dia inteiro (8h)</option>
            </select>
          </div>

          {/* Cliente */}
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

          {/* Projeto (aparece só se tiver cliente) */}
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

          {/* Responsável */}
          <div className="md:col-span-2">
            <label className={labelClass}>Responsável (opcional)</label>
            <select name="responsibleId" value={form.responsibleId} onChange={handleChange} className={inputClass}>
              <option value="">Sem responsável definido</option>
              {responsibles.map(r => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>

          {/* Endereço */}
          <div className="md:col-span-2">
            <label className={labelClass}>Local / Endereço</label>
            <input
              name="address"
              value={form.address}
              onChange={handleChange}
              className={inputClass}
              placeholder="Rua, número, bairro — ou link do Maps"
            />
          </div>

          {/* Observações */}
          <div className="md:col-span-2">
            <label className={labelClass}>Observações</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={3}
              className={inputClass}
              placeholder="Detalhes do serviço, equipamentos necessários..."
            />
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
          {loading ? 'Salvando...' : appointmentId ? 'Salvar Alterações' : 'Agendar'}
        </button>
      </div>
    </form>
  )
}