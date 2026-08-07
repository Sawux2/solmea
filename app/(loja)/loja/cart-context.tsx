'use client'

import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'

export interface CartItem {
  id:           string
  name:         string
  slug:         string
  price:        number
  image:        string | null
  quantity:     number
  stockQty:     number
}

interface CartContext {
  items:       CartItem[]
  total:       number
  count:       number
  addItem:     (item: Omit<CartItem, 'quantity'>) => void
  removeItem:  (id: string) => void
  updateQty:   (id: string, qty: number) => void
  clearCart:   () => void
}

const CartCtx = createContext<CartContext | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  // Inicializa direto do localStorage — sem useEffect para evitar cascading renders
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === 'undefined') return []
    try {
      const saved = localStorage.getItem('firesafe_cart')
      return saved ? (JSON.parse(saved) as CartItem[]) : []
    } catch {
      return []
    }
  })

  // Ref para pular o save no primeiro render (evita sobrescrever com [] em SSR)
  const isFirst = useRef(true)

  useEffect(() => {
    if (isFirst.current) { isFirst.current = false; return }
    localStorage.setItem('firesafe_cart', JSON.stringify(items))
  }, [items])

  const addItem = useCallback((item: Omit<CartItem, 'quantity'>) => {
    setItems(prev => {
      const exists = prev.find(i => i.id === item.id)
      if (exists) {
        return prev.map(i =>
          i.id === item.id
            ? { ...i, quantity: Math.min(i.quantity + 1, item.stockQty) }
            : i
        )
      }
      return [...prev, { ...item, quantity: 1 }]
    })
  }, [])

  const removeItem = useCallback((id: string) => {
    setItems(prev => prev.filter(i => i.id !== id))
  }, [])

  const updateQty = useCallback((id: string, qty: number) => {
    if (qty <= 0) { removeItem(id); return }
    setItems(prev => prev.map(i =>
      i.id === id ? { ...i, quantity: Math.min(qty, i.stockQty) } : i
    ))
  }, [removeItem])

  const clearCart = useCallback(() => setItems([]), [])

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const count = items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <CartCtx.Provider value={{ items, total, count, addItem, removeItem, updateQty, clearCart }}>
      {children}
    </CartCtx.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartCtx)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}