'use client'

import { useState } from 'react'
import { FileDown, Loader2 } from 'lucide-react'

export default function DownloadPdfButton({ quoteId, quoteNumber }: {
  quoteId: string
  quoteNumber: string
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleDownload() {
    setLoading(true)
    setError('')

    try {
      const res = await fetch(`/api/orcamentos/${quoteId}/pdf`)

      if (!res.ok) {
        setError('Erro ao gerar PDF')
        return
      }

      // Cria link de download e dispara
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `orcamento-${quoteNumber}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch {
      setError('Erro de conexão')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button
        onClick={handleDownload}
        disabled={loading}
        className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
      >
        {loading
          ? <><Loader2 className="w-4 h-4 animate-spin" /> Gerando PDF...</>
          : <><FileDown className="w-4 h-4" /> Baixar PDF</>
        }
      </button>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
}