'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCart } from '../cart-context'
import Link from 'next/link'
import { ShieldCheck, Package } from 'lucide-react'

function formatBRL(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

const paymentOptions = [
  { value: 'PIX',            label: '💠 PIX',              desc: 'Aprovação imediata' },
  { value: 'CARTAO_CREDITO', label: '💳 Cartão de Crédito', desc: 'Pago no ato da entrega' },
  { value: 'BOLETO',         label: '📄 Boleto',            desc: 'Vencimento em 3 dias, enviado via email' },
]

export default function CheckoutPage() {
  const router   = useRouter()
  const { items, total, clearCart } = useCart()
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const [form, setForm] = useState({
    name:           '',
    email:          '',
    phone:          '',
    cpfCnpj:        '',
    companyName:    '',
    addressStreet:  '',
    addressNumber:  '',
    addressCity:    '',
    addressState:   'SP',
    addressZip:     '',
    paymentMethod:  'PIX',
    notes:          '',
  })

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (items.length === 0) { setError('Carrinho vazio'); return }
    if (!form.name || !form.email || !form.phone) { setError('Preencha nome, email e telefone'); return }

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/pedidos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            name:        form.name,
            email:       form.email,
            phone:       form.phone,
            cpfCnpj:     form.cpfCnpj     || null,
            companyName: form.companyName  || null,
          },
          shippingAddress: {
            street:  form.addressStreet,
            number:  form.addressNumber,
            city:    form.addressCity,
            state:   form.addressState,
            zip:     form.addressZip,
          },
          paymentMethod: form.paymentMethod,
          notes:         form.notes || null,
          items: items.map(i => ({
            productId:  i.id,
            name:       i.name,
            quantity:   i.quantity,
            unitPrice:  i.price,
            totalPrice: i.price * i.quantity,
          })),
          subtotal: total,
          total,
        }),
      })

      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Erro ao criar pedido'); return }

      clearCart()
      router.push(`/loja/pedido/${data.data.orderNumber}`)
    } catch {
      setError('Erro de conexão')
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <p className="text-gray-500 mb-4">Seu carrinho está vazio.</p>
        <Link href="/loja" className="text-red-600 hover:underline">← Voltar para a loja</Link>
      </div>
    )
  }

  const inputClass = "w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
  const labelClass = "block text-xs font-medium text-gray-600 mb-1"

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Finalizar Pedido</h1>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Formulário */}
          <div className="lg:col-span-2 space-y-5">

            {/* Dados pessoais */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <h2 className="font-semibold text-gray-900 mb-4">Seus dados</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className={labelClass}>Nome completo *</label>
                  <input name="name" value={form.name} onChange={handleChange} required className={inputClass} placeholder="João da Silva" />
                </div>
                <div>
                  <label className={labelClass}>Email *</label>
                  <input type="email" name="email" value={form.email} onChange={handleChange} required className={inputClass} placeholder="joao@email.com" />
                </div>
                <div>
                  <label className={labelClass}>Telefone / WhatsApp *</label>
                  <input name="phone" value={form.phone} onChange={handleChange} required className={inputClass} placeholder="(11) 99999-9999" />
                </div>
                <div>
                  <label className={labelClass}>CPF / CNPJ</label>
                  <input name="cpfCnpj" value={form.cpfCnpj} onChange={handleChange} className={inputClass} placeholder="00.000.000/0001-00" />
                </div>
                <div>
                  <label className={labelClass}>Empresa (opcional)</label>
                  <input name="companyName" value={form.companyName} onChange={handleChange} className={inputClass} placeholder="Nome da empresa" />
                </div>
              </div>
            </div>

            {/* Endereço */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <h2 className="font-semibold text-gray-900 mb-4">Endereço de entrega</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>CEP</label>
                  <input name="addressZip" value={form.addressZip} onChange={handleChange} className={inputClass} placeholder="00000-000" />
                </div>
                <div>
                  <label className={labelClass}>Número</label>
                  <input name="addressNumber" value={form.addressNumber} onChange={handleChange} className={inputClass} placeholder="123" />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Rua / Avenida</label>
                  <input name="addressStreet" value={form.addressStreet} onChange={handleChange} className={inputClass} placeholder="Rua das Flores" />
                </div>
                <div>
                  <label className={labelClass}>Cidade</label>
                  <input name="addressCity" value={form.addressCity} onChange={handleChange} className={inputClass} placeholder="São Paulo" />
                </div>
                <div>
                  <label className={labelClass}>Estado</label>
                  <select name="addressState" value={form.addressState} onChange={handleChange} className={inputClass}>
                    {['SP','RJ','MG','RS','PR','SC','BA','GO','PE','CE','AM','PA','MT','MS','ES','RN','PB','AL','SE','PI','MA','TO','RO','AC','AP','RR','DF'].map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Pagamento */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <h2 className="font-semibold text-gray-900 mb-4">Forma de pagamento</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {paymentOptions.map(opt => (
                  <label key={opt.value}
                    className={`flex flex-col items-center text-center p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      form.paymentMethod === opt.value
                        ? 'border-red-500 bg-red-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}>
                    <input type="radio" name="paymentMethod" value={opt.value}
                      checked={form.paymentMethod === opt.value}
                      onChange={handleChange} className="sr-only" />
                    <span className="text-2xl mb-1">{opt.label.split(' ')[0]}</span>
                    <span className="text-sm font-medium text-gray-900">{opt.label.split(' ').slice(1).join(' ')}</span>
                    <span className="text-xs text-gray-400 mt-0.5">{opt.desc}</span>
                  </label>
                ))}
              </div>
              <div className="mt-4">
                <label className={labelClass}>Observações (opcional)</label>
                <textarea name="notes" value={form.notes} onChange={handleChange}
                  rows={2} className={inputClass} placeholder="Alguma observação sobre o pedido?" />
              </div>
            </div>

          </div>

          {/* Resumo */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm sticky top-24">
              <h2 className="font-bold text-gray-900 mb-4">Resumo</h2>

              <div className="space-y-3 mb-4">
                {items.map(item => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gray-50 border border-gray-100 overflow-hidden shrink-0 flex items-center justify-center">
                      {item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.image} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <Package className="w-5 h-5 text-gray-200" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-800 line-clamp-1">{item.name}</p>
                      <p className="text-xs text-gray-400">x{item.quantity}</p>
                    </div>
                    <span className="text-xs font-bold text-gray-800 shrink-0">
                      {formatBRL(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 pt-4 mb-5">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-900">Total</span>
                  <span className="text-xl font-black text-red-600">{formatBRL(total)}</span>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-3 py-2 text-sm text-red-600 mb-4">{error}</div>
              )}

              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white py-4 rounded-xl font-bold text-base transition-colors">
                {loading ? (
                  <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Processando...</>
                ) : (
                  <><ShieldCheck className="w-5 h-5" /> Confirmar Pedido</>
                )}
              </button>

              <p className="text-xs text-center text-gray-400 mt-3">🔒 Seus dados estão seguros</p>
            </div>
          </div>

        </div>
      </form>
    </div>
  )
}