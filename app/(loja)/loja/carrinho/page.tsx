'use client'

import { useCart } from '../cart-context'
import Link from 'next/link'
import { Trash2, Plus, Minus, ShoppingCart, ArrowRight, Package } from 'lucide-react'

function formatBRL(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function CarrinhoPage() {
  const { items, total, updateQty, removeItem } = useCart()

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <ShoppingCart className="w-16 h-16 mx-auto text-gray-200 mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Carrinho vazio</h1>
        <p className="text-gray-500 mb-8">Adicione produtos para continuar</p>
        <Link href="/loja"
          className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-medium transition-colors">
          Ver produtos
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">
        Carrinho <span className="text-gray-400 font-normal text-lg">({items.length} {items.length === 1 ? 'item' : 'itens'})</span>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Lista de itens */}
        <div className="lg:col-span-2 space-y-4">
          {items.map(item => (
            <div key={item.id} className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm flex gap-4">
              {/* Imagem */}
              <div className="w-20 h-20 rounded-xl bg-gray-50 border border-gray-100 overflow-hidden shrink-0 flex items-center justify-center">
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <Package className="w-8 h-8 text-gray-200" />
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <Link href={`/loja/${item.slug}`} className="font-semibold text-gray-900 hover:text-red-600 transition-colors line-clamp-2 text-sm">
                  {item.name}
                </Link>
                <p className="text-lg font-bold text-red-600 mt-1">{formatBRL(item.price)}</p>

                <div className="flex items-center justify-between mt-3">
                  {/* Quantidade */}
                  <div className="flex items-center gap-2 bg-gray-50 rounded-xl border border-gray-200 p-1">
                    <button onClick={() => updateQty(item.id, item.quantity - 1)}
                      className="w-7 h-7 rounded-lg hover:bg-gray-200 flex items-center justify-center transition-colors">
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                    <button onClick={() => updateQty(item.id, item.quantity + 1)}
                      disabled={item.quantity >= item.stockQty}
                      className="w-7 h-7 rounded-lg hover:bg-gray-200 flex items-center justify-center transition-colors disabled:opacity-30">
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-gray-800">{formatBRL(item.price * item.quantity)}</span>
                    <button onClick={() => removeItem(item.id)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <Link href="/loja" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600 transition-colors mt-2">
            ← Continuar comprando
          </Link>
        </div>

        {/* Resumo */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm sticky top-24">
            <h2 className="font-bold text-gray-900 mb-4">Resumo do pedido</h2>

            <div className="space-y-2 text-sm mb-4">
              {items.map(item => (
                <div key={item.id} className="flex justify-between text-gray-600">
                  <span className="line-clamp-1 flex-1 pr-2">{item.name} x{item.quantity}</span>
                  <span className="shrink-0">{formatBRL(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-900">Total</span>
                <span className="text-2xl font-black text-red-600">{formatBRL(total)}</span>
              </div>
              <p className="text-xs text-gray-400 mt-1">Frete calculado no checkout</p>
            </div>

            <Link href="/loja/checkout"
              className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white py-4 rounded-xl font-bold text-lg transition-colors">
              Finalizar Pedido <ArrowRight className="w-5 h-5" />
            </Link>

            <p className="text-xs text-center text-gray-400 mt-3">
              🔒 Compra 100% segura
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}