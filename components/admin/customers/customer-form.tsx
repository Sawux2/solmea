// components/admin/customers/customer-form.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface CustomerFormProps {
  initialData?: Record<string, unknown>
  customerId?: string
}

export default function CustomerForm({ initialData, customerId }: CustomerFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: (initialData?.name as string) || '',
    email: (initialData?.email as string) || '',
    phone: (initialData?.phone as string) || '',
    whatsapp: (initialData?.whatsapp as string) || '',
    cpfCnpj: (initialData?.cpfCnpj as string) || '',
    type: (initialData?.type as string) || 'PJ',
    companyName: (initialData?.companyName as string) || '',
    status: (initialData?.status as string) || 'PROSPECTO',
    source: (initialData?.source as string) || '',
    notes: (initialData?.notes as string) || '',
    addressStreet: (initialData?.addressStreet as string) || '',
    addressNumber: (initialData?.addressNumber as string) || '',
    addressComplement: (initialData?.addressComplement as string) || '',
    addressNeighborhood: (initialData?.addressNeighborhood as string) || '',
    addressCity: (initialData?.addressCity as string) || '',
    addressState: (initialData?.addressState as string) || '',
    addressZip: (initialData?.addressZip as string) || '',
  })

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const url = customerId ? `/api/clientes/${customerId}` : '/api/clientes'
      const method = customerId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Erro ao salvar')
        return
      }

      router.push('/admin/clientes')
      router.refresh()
    } catch {
      setError('Erro de conexão')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
  const labelClass = "block text-xs font-medium text-gray-600 mb-1"

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      {/* Tipo de pessoa */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4">Tipo de Cliente</h3>
        <div className="flex gap-3">
          {['PF', 'PJ'].map(t => (
            <button
              key={t}
              type="button"
              onClick={() => setForm(prev => ({ ...prev, type: t }))}
              className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors
                ${form.type === t
                  ? 'bg-red-600 text-white border-red-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-red-300'
                }`}
            >
              {t === 'PF' ? '👤 Pessoa Física' : '🏢 Pessoa Jurídica'}
            </button>
          ))}
        </div>
      </div>

      {/* Dados principais */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4">Dados Principais</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className={labelClass}>Nome completo *</label>
            <input name="name" value={form.name} onChange={handleChange} required className={inputClass} placeholder="Nome do responsável" />
          </div>
          {form.type === 'PJ' && (
            <div className="md:col-span-2">
              <label className={labelClass}>Razão Social</label>
              <input name="companyName" value={form.companyName} onChange={handleChange} className={inputClass} placeholder="Nome da empresa" />
            </div>
          )}
          <div>
            <label className={labelClass}>{form.type === 'PF' ? 'CPF' : 'CNPJ'}</label>
            <input name="cpfCnpj" value={form.cpfCnpj} onChange={handleChange} className={inputClass} placeholder={form.type === 'PF' ? '000.000.000-00' : '00.000.000/0001-00'} />
          </div>
          <div>
            <label className={labelClass}>Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} className={inputClass} placeholder="email@empresa.com.br" />
          </div>
          <div>
            <label className={labelClass}>Telefone</label>
            <input name="phone" value={form.phone} onChange={handleChange} className={inputClass} placeholder="(11) 9999-9999" />
          </div>
          <div>
            <label className={labelClass}>WhatsApp</label>
            <input name="whatsapp" value={form.whatsapp} onChange={handleChange} className={inputClass} placeholder="(11) 99999-9999" />
          </div>
          <div>
            <label className={labelClass}>Status</label>
            <select name="status" value={form.status} onChange={handleChange} className={inputClass}>
              <option value="PROSPECTO">Prospecto</option>
              <option value="ATIVO">Ativo</option>
              <option value="INATIVO">Inativo</option>
              <option value="BLOQUEADO">Bloqueado</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Origem do Lead</label>
            <select name="source" value={form.source} onChange={handleChange} className={inputClass}>
              <option value="">Não informado</option>
              <option value="site">Site</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="indicacao">Indicação</option>
              <option value="google_ads">Google Ads</option>
              <option value="meta_ads">Meta Ads</option>
              <option value="outros">Outros</option>
            </select>
          </div>
        </div>
      </div>

      {/* Endereço */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4">Endereço</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>CEP</label>
            <input name="addressZip" value={form.addressZip} onChange={handleChange} className={inputClass} placeholder="00000-000" />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Rua / Logradouro</label>
            <input name="addressStreet" value={form.addressStreet} onChange={handleChange} className={inputClass} placeholder="Rua, Avenida..." />
          </div>
          <div>
            <label className={labelClass}>Número</label>
            <input name="addressNumber" value={form.addressNumber} onChange={handleChange} className={inputClass} placeholder="123" />
          </div>
          <div>
            <label className={labelClass}>Complemento</label>
            <input name="addressComplement" value={form.addressComplement} onChange={handleChange} className={inputClass} placeholder="Sala, Andar..." />
          </div>
          <div>
            <label className={labelClass}>Bairro</label>
            <input name="addressNeighborhood" value={form.addressNeighborhood} onChange={handleChange} className={inputClass} placeholder="Bairro" />
          </div>
          <div>
            <label className={labelClass}>Cidade</label>
            <input name="addressCity" value={form.addressCity} onChange={handleChange} className={inputClass} placeholder="São Paulo" />
          </div>
          <div>
            <label className={labelClass}>Estado</label>
            <select name="addressState" value={form.addressState} onChange={handleChange} className={inputClass}>
              <option value="">Selecione</option>
              {['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'].map(uf => (
                <option key={uf} value={uf}>{uf}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Observações */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4">Observações</h3>
        <textarea
          name="notes"
          value={form.notes}
          onChange={handleChange}
          rows={3}
          className={inputClass}
          placeholder="Informações adicionais sobre o cliente..."
        />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Botões */}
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
          {loading ? 'Salvando...' : customerId ? 'Salvar Alterações' : 'Cadastrar Cliente'}
        </button>
      </div>
    </form>
  )
}