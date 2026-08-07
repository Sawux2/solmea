'use client'

import Link from 'next/link'
import { FileText, ChevronRight, Trash2 } from 'lucide-react'

interface Project {
  id: string
  projectNumber: string
  name: string
  type: string
  status: string
  deadline: string | null
  customer: { id: string; name: string; companyName: string | null }
  responsible: { id: string; name: string } | null
  quote: { id: string; quoteNumber: string } | null
  _count: { documents: number; appointments: number }
}

const typeLabels: Record<string, string> = {
  AVCB: 'AVCB', CLCB: 'CLCB', BRIGADA_INCENDIO: 'Brigada',
  ALVARA_FUNCIONAMENTO: 'Alvará', PROJETO_SPDA: 'SPDA',
  PROJETO_HIDRAULICO: 'Hidráulico', PROJETO_TECNICO: 'Proj. Técnico',
  SINALIZACAO: 'Sinalização', RECARGA_EXTINTOR: 'Recarga',
  VENDA_EXTINTOR: 'Extintor', OUTROS: 'Outros',
}

const typeColors: Record<string, string> = {
  AVCB: 'bg-red-100 text-red-700',
  CLCB: 'bg-orange-100 text-orange-700',
  BRIGADA_INCENDIO: 'bg-yellow-100 text-yellow-700',
  ALVARA_FUNCIONAMENTO: 'bg-blue-100 text-blue-700',
  PROJETO_SPDA: 'bg-purple-100 text-purple-700',
  RECARGA_EXTINTOR: 'bg-green-100 text-green-700',
  VENDA_EXTINTOR: 'bg-teal-100 text-teal-700',
  OUTROS: 'bg-gray-100 text-gray-600',
}

interface KanbanCardProps {
  project: Project
  onStatusChange: (id: string, status: string) => void
  onDelete: (id: string) => void
  nextStatus: string | null
  nextStatusLabel: string | null
}

export default function KanbanCard({ project, onStatusChange, onDelete, nextStatus, nextStatusLabel }: KanbanCardProps) {
  const isOverdue = project.deadline
    && new Date(project.deadline) < new Date()
    && project.status !== 'CONCLUIDO'

  return (
    <div className={`bg-white rounded-xl border shadow-sm hover:shadow-md transition-all p-3.5 space-y-2.5
      ${isOverdue ? 'border-red-300 bg-red-50/30' : 'border-gray-100'}`}>

      {/* Tipo badge + número */}
      <div className="flex items-center justify-between">
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${typeColors[project.type] || 'bg-gray-100 text-gray-600'}`}>
          {typeLabels[project.type] || project.type}
        </span>
        <span className="text-xs text-gray-300">{project.projectNumber}</span>
      </div>

      {/* Cliente */}
      <div>
        <Link
          href={`/admin/projetos/${project.id}`}
          className="text-sm font-semibold text-gray-900 hover:text-red-600 transition-colors line-clamp-1"
        >
          {project.customer.name}
        </Link>
        {project.customer.companyName && (
          <p className="text-xs text-gray-400 line-clamp-1">{project.customer.companyName}</p>
        )}
      </div>

      {/* Orçamento vinculado */}
      {project.quote && (
        <div className="flex items-center gap-1.5">
          <FileText className="w-3 h-3 text-gray-300" />
          <Link
            href={`/admin/orcamentos/${project.quote.id}`}
            className="text-xs text-gray-400 hover:text-red-600 transition-colors"
          >
            {project.quote.quoteNumber}
          </Link>
        </div>
      )}

      {/* Prazo vencido */}
      {isOverdue && (
        <p className="text-xs text-red-500 font-medium">⚠ Prazo vencido</p>
      )}

      {/* Footer: delete + avançar status */}
      <div className="pt-1 border-t border-gray-50 flex items-center justify-between">
        <button
          onClick={() => onDelete(project.id)}
          className="p-1 rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-500 transition-colors"
          title="Excluir projeto"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
        {nextStatus && (
          <button
            onClick={() => onStatusChange(project.id, nextStatus)}
            className="flex items-center gap-1 text-xs text-red-600 hover:text-red-700 font-medium py-1 px-2 rounded-lg hover:bg-red-50 transition-colors"
          >
            {nextStatusLabel} <ChevronRight className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  )
}