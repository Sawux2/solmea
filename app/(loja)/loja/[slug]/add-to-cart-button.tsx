'use client'

import { useState } from 'react'
import { ShoppingCart, Check } from 'lucide-react'
import { useCart } from '../cart-context'

interface Props {
  product: {
    id: string
    name: string
    slug: string
    price: number
    images: string[]
    stockQty: number
  }
}

export default function AddToCartButton({ product }: Props) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)

  function handleAdd() {
    addItem({
      id:       product.id,
      name:     product.name,
      slug:     product.slug,
      price:    product.price,
      image:    product.images[0] || null,
      stockQty: product.stockQty,
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <button
      onClick={handleAdd}
      disabled={product.stockQty === 0}
      className={`flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold border-2 transition-all disabled:opacity-30 disabled:cursor-not-allowed ${
        added
          ? 'bg-green-500 border-green-500 text-white'
          : 'border-red-600 text-red-600 hover:bg-red-50'
      }`}>
      {added ? (
        <><Check className="w-5 h-5" /> Adicionado!</>
      ) : (
        <><ShoppingCart className="w-5 h-5" /> Adicionar ao Carrinho</>
      )}
    </button>
  )
}