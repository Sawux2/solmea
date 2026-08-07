'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { XCircle } from 'lucide-react'

export default function RefuseQuoteButton({ quoteId }: { quoteId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleRefuse() {
    if (!confirm('Deseja marcar este orçamento como recusado?')) return
    setLoading(true)
    await fetch(`/api/orcamentos/${quoteId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'RECUSADO' })
    })
    setLoading(false)
    router.refresh()
  }

  return (
    <button
      onClick={handleRefuse}
      disabled={loading}
      className="flex items-center gap-2 px-4 py-2 border border-red-200 text-red-600 text-sm rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
    >
      <XCircle className="w-4 h-4" />
      {loading ? 'Salvando...' : 'Marcar como recusado'}
    </button>
  )
}