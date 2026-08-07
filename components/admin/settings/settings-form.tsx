// components/admin/settings/settings-form.tsx
'use client'

import { useState, useEffect, useRef } from 'react'
import { Upload, Save, Building, MapPin, Palette, FileText, Share2, CheckCircle } from 'lucide-react'
import Image from 'next/image'

interface Settings {
  company_name: string
  company_tradename: string
  company_cnpj: string
  company_email: string
  company_phone: string
  company_whatsapp: string
  company_website: string
  company_address_street: string
  company_address_number: string
  company_address_complement: string
  company_address_neighborhood: string
  company_address_city: string
  company_address_state: string
  company_address_zip: string
  company_logo_url: string
  company_primary_color: string
  company_secondary_color: string
  company_ie: string
  company_im: string
  company_crt: string
  quote_validity_days: string
  quote_payment_terms: string
  quote_footer_notes: string
  social_instagram: string
  social_facebook: string
  social_linkedin: string
}

export default function SettingsForm() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [activeTab, setActiveTab] = useState('empresa')
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetch('/api/configuracoes')
      .then(r => r.json())
      .then(d => {
        setSettings(d.data)
        setLoading(false)
      })
  }, [])

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    setSettings(prev => prev ? { ...prev, [e.target.name]: e.target.value } : prev)
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingLogo(true)
    const formData = new FormData()
    formData.append('logo', file)

    const res = await fetch('/api/configuracoes/upload-logo', {
      method: 'POST',
      body: formData,
    })

    const data = await res.json()
    if (res.ok) {
      setSettings(prev => prev ? { ...prev, company_logo_url: data.data.url } : prev)
    }
    setUploadingLogo(false)
  }

  async function handleSave() {
    if (!settings) return
    setSaving(true)

    const res = await fetch('/api/configuracoes', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    })

    setSaving(false)
    if (res.ok) {
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }
  }

  const inputClass = "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
  const labelClass = "block text-xs font-medium text-gray-600 mb-1"

  const tabs = [
    { key: 'empresa', label: 'Empresa', icon: Building },
    { key: 'endereco', label: 'Endereço', icon: MapPin },
    { key: 'fiscal', label: 'Fiscal', icon: FileText },
    { key: 'orcamentos', label: 'Orçamentos', icon: FileText },
    { key: 'visual', label: 'Visual', icon: Palette },
    { key: 'redes', label: 'Redes Sociais', icon: Share2 },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!settings) return null

  return (
    <div className="space-y-6">

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex overflow-x-auto border-b border-gray-100">
          {tabs.map(tab => {
            const Icon = tab.icon
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-5 py-4 text-sm font-medium whitespace-nowrap transition-colors border-b-2
                  ${activeTab === tab.key
                    ? 'border-red-600 text-red-600 bg-red-50'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            )
          })}
        </div>

        <div className="p-6">

          {/* ABA: EMPRESA */}
          {activeTab === 'empresa' && (
            <div className="space-y-6">
              {/* Logo */}
              <div>
                <label className={labelClass}>Logo da Empresa</label>
                <div className="flex items-center gap-4">
                  <div className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden bg-gray-50">
                    {settings.company_logo_url ? (
                      <Image
                        src={settings.company_logo_url}
                        alt="Logo"
                        width={96}
                        height={96}
                        className="object-contain w-full h-full p-1"
                      />
                    ) : (
                      <Building className="w-8 h-8 text-gray-300" />
                    )}
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingLogo}
                      className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
                    >
                      <Upload className="w-4 h-4" />
                      {uploadingLogo ? 'Enviando...' : 'Enviar Logo'}
                    </button>
                    <p className="text-xs text-gray-400 mt-1">PNG, JPG, SVG ou WEBP — Máx 2MB</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className={labelClass}>Razão Social *</label>
                  <input name="company_name" value={settings.company_name} onChange={handleChange} className={inputClass} placeholder="Extinauto Contra Incêndio Ltda" />
                </div>
                <div className="md:col-span-2">
                  <label className={labelClass}>Nome Fantasia</label>
                  <input name="company_tradename" value={settings.company_tradename} onChange={handleChange} className={inputClass} placeholder="Extinauto" />
                </div>
                <div>
                  <label className={labelClass}>CNPJ *</label>
                  <input name="company_cnpj" value={settings.company_cnpj} onChange={handleChange} className={inputClass} placeholder="00.000.000/0001-00" />
                </div>
                <div>
                  <label className={labelClass}>Email</label>
                  <input type="email" name="company_email" value={settings.company_email} onChange={handleChange} className={inputClass} placeholder="contato@empresa.com.br" />
                </div>
                <div>
                  <label className={labelClass}>Telefone</label>
                  <input name="company_phone" value={settings.company_phone} onChange={handleChange} className={inputClass} placeholder="(11) 3333-4444" />
                </div>
                <div>
                  <label className={labelClass}>WhatsApp</label>
                  <input name="company_whatsapp" value={settings.company_whatsapp} onChange={handleChange} className={inputClass} placeholder="(11) 99999-9999" />
                </div>
                <div className="md:col-span-2">
                  <label className={labelClass}>Website</label>
                  <input name="company_website" value={settings.company_website} onChange={handleChange} className={inputClass} placeholder="https://www.empresa.com.br" />
                </div>
              </div>
            </div>
          )}

          {/* ABA: ENDEREÇO */}
          {activeTab === 'endereco' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>CEP</label>
                <input name="company_address_zip" value={settings.company_address_zip} onChange={handleChange} className={inputClass} placeholder="00000-000" />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Rua / Logradouro</label>
                <input name="company_address_street" value={settings.company_address_street} onChange={handleChange} className={inputClass} placeholder="Rua das Flores" />
              </div>
              <div>
                <label className={labelClass}>Número</label>
                <input name="company_address_number" value={settings.company_address_number} onChange={handleChange} className={inputClass} placeholder="123" />
              </div>
              <div>
                <label className={labelClass}>Complemento</label>
                <input name="company_address_complement" value={settings.company_address_complement} onChange={handleChange} className={inputClass} placeholder="Sala 5, Andar 2" />
              </div>
              <div>
                <label className={labelClass}>Bairro</label>
                <input name="company_address_neighborhood" value={settings.company_address_neighborhood} onChange={handleChange} className={inputClass} placeholder="Centro" />
              </div>
              <div>
                <label className={labelClass}>Cidade</label>
                <input name="company_address_city" value={settings.company_address_city} onChange={handleChange} className={inputClass} placeholder="São Paulo" />
              </div>
              <div>
                <label className={labelClass}>Estado</label>
                <select name="company_address_state" value={settings.company_address_state} onChange={handleChange} className={inputClass}>
                  <option value="">Selecione</option>
                  {['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'].map(uf => (
                    <option key={uf} value={uf}>{uf}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* ABA: FISCAL */}
          {activeTab === 'fiscal' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Inscrição Estadual</label>
                <input name="company_ie" value={settings.company_ie} onChange={handleChange} className={inputClass} placeholder="000.000.000.000" />
              </div>
              <div>
                <label className={labelClass}>Inscrição Municipal</label>
                <input name="company_im" value={settings.company_im} onChange={handleChange} className={inputClass} placeholder="00000000" />
              </div>
              <div>
                <label className={labelClass}>Regime Tributário</label>
                <select name="company_crt" value={settings.company_crt} onChange={handleChange} className={inputClass}>
                  <option value="">Selecione</option>
                  <option value="1">Simples Nacional</option>
                  <option value="2">Simples Nacional — Excesso</option>
                  <option value="3">Regime Normal</option>
                  <option value="4">MEI</option>
                </select>
              </div>
            </div>
          )}

          {/* ABA: ORÇAMENTOS */}
          {activeTab === 'orcamentos' && (
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className={labelClass}>Validade padrão dos orçamentos (dias)</label>
                <input
                  type="number"
                  name="quote_validity_days"
                  value={settings.quote_validity_days}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="30"
                  min="1"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Ao criar um orçamento, a data de validade será preenchida automaticamente com este valor
                </p>
              </div>
              <div>
                <label className={labelClass}>Condições de pagamento padrão</label>
                <input
                  name="quote_payment_terms"
                  value={settings.quote_payment_terms}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="À vista ou conforme negociação"
                />
              </div>
              <div>
                <label className={labelClass}>Rodapé padrão dos orçamentos</label>
                <textarea
                  name="quote_footer_notes"
                  value={settings.quote_footer_notes}
                  onChange={handleChange}
                  rows={4}
                  className={inputClass}
                  placeholder="Texto que aparece no rodapé do PDF do orçamento..."
                />
                <p className="text-xs text-gray-400 mt-1">
                  Use <code className="bg-gray-100 px-1 rounded">{'{validity_days}'}</code> para inserir a validade automaticamente
                </p>
              </div>
            </div>
          )}

          {/* ABA: VISUAL */}
          {activeTab === 'visual' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Cor primária (PDFs e documentos)</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    name="company_primary_color"
                    value={settings.company_primary_color}
                    onChange={handleChange}
                    className="w-12 h-10 rounded-lg border border-gray-200 cursor-pointer"
                  />
                  <input
                    name="company_primary_color"
                    value={settings.company_primary_color}
                    onChange={handleChange}
                    className={`${inputClass} flex-1`}
                    placeholder="#CC2200"
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Cor secundária</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    name="company_secondary_color"
                    value={settings.company_secondary_color}
                    onChange={handleChange}
                    className="w-12 h-10 rounded-lg border border-gray-200 cursor-pointer"
                  />
                  <input
                    name="company_secondary_color"
                    value={settings.company_secondary_color}
                    onChange={handleChange}
                    className={`${inputClass} flex-1`}
                    placeholder="#1A1A2E"
                  />
                </div>
              </div>
              <div className="md:col-span-2">
                <div
                  className="rounded-xl p-4 text-white text-center text-sm font-medium"
                  style={{ backgroundColor: settings.company_primary_color }}
                >
                  Preview da cor primária — {settings.company_name || 'Nome da Empresa'}
                </div>
              </div>
            </div>
          )}

          {/* ABA: REDES SOCIAIS */}
          {activeTab === 'redes' && (
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className={labelClass}>Instagram</label>
                <input name="social_instagram" value={settings.social_instagram} onChange={handleChange} className={inputClass} placeholder="https://instagram.com/suaempresa" />
              </div>
              <div>
                <label className={labelClass}>Facebook</label>
                <input name="social_facebook" value={settings.social_facebook} onChange={handleChange} className={inputClass} placeholder="https://facebook.com/suaempresa" />
              </div>
              <div>
                <label className={labelClass}>LinkedIn</label>
                <input name="social_linkedin" value={settings.social_linkedin} onChange={handleChange} className={inputClass} placeholder="https://linkedin.com/company/suaempresa" />
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Botão salvar fixo */}
      <div className="flex items-center justify-between bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
        <p className="text-sm text-gray-500">
          As alterações serão aplicadas em todo o sistema imediatamente
        </p>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
        >
          {saved ? (
            <><CheckCircle className="w-4 h-4" /> Salvo!</>
          ) : (
            <><Save className="w-4 h-4" /> {saving ? 'Salvando...' : 'Salvar Configurações'}</>
          )}
        </button>
      </div>
    </div>
  )
}