'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle } from 'lucide-react'

interface ApproveQuoteButtonProps {
  quoteId: string
  estimatedValue: number | null
  customerName: string
}

const projectTypes = [
  { value: 'AVCB', label: 'AVCB' },
  { value: 'CLCB', label: 'CLCB' },
  { value: 'BRIGADA_INCENDIO', label: 'Brigada de Incêndio' },
  { value: 'ALVARA_FUNCIONAMENTO', label: 'Alvará de Funcionamento' },
  { value: 'PROJETO_SPDA', label: 'Projeto SPDA' },
  { value: 'PROJETO_HIDRAULICO', label: 'Projeto Hidráulico' },
  { value: 'SINALIZACAO', label: 'Sinalização' },
  { value: 'RECARGA_EXTINTOR', label: 'Recarga de Extintor' },
  { value: 'VENDA_EXTINTOR', label: 'Venda de Extintor' },
  { value: 'OUTROS', label: 'Outros' },
]

export default function ApproveQuoteButton({ quoteId, estimatedValue, customerName }: ApproveQuoteButtonProps) {
  const router = useRouter()
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [projectName, setProjectName] = useState(`Projeto - ${customerName}`)
  const [projectType, setProjectType] = useState('OUTROS')
  const [finalValue, setFinalValue] = useState(estimatedValue || '')

  async function handleApprove() {
    setLoading(true)
    try {
      const res = await fetch(`/api/orcamentos/${quoteId}/aprovar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ finalValue: parseFloat(String(finalValue)), projectName, projectType })
      })
      const data = await res.json()
      if (res.ok) {
        setShowModal(false)
        router.push(`/admin/projetos/${data.data.project.id}`)
        router.refresh()
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button onClick={() => setShowModal(true)}
        className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors">
        <CheckCircle className="w-4 h-4" /> Aprovar e criar projeto
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h3 className="text-lg font-bold text-gray-900 mb-4">✅ Aprovar Orçamento</h3>
            <p className="text-sm text-gray-500 mb-4">
              Um projeto será criado automaticamente para este orçamento.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Nome do Projeto</label>
                <input value={projectName} onChange={e => setProjectName(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Tipo do Projeto</label>
                <select value={projectType} onChange={e => setProjectType(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                  {projectTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Valor Final (R$)</label>
                <input type="number" min="0" step="0.01" value={finalValue}
                  onChange={e => setFinalValue(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)}
                className="flex-1 py-2 border border-gray-200 text-sm text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
                Cancelar
              </button>
              <button onClick={handleApprove} disabled={loading}
                className="flex-1 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50">
                {loading ? 'Criando...' : 'Confirmar Aprovação'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}