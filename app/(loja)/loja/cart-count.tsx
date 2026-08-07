'use client'

import { useCart } from './cart-context'

export default function CartCount() {
  const { count } = useCart()
  if (count === 0) return null
  return (
    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
      {count > 9 ? '9+' : count}
    </span>
  )
}