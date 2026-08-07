'use client'

import KanbanCard from './kanban-card'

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

interface KanbanColumnProps {
  title: string
  status: string
  projects: Project[]
  color: string
  nextStatus: string | null
  nextStatusLabel: string | null
  onStatusChange: (id: string, status: string) => void
  onDelete: (id: string) => void
}

export default function KanbanColumn({
  title, projects, color, nextStatus, nextStatusLabel, onStatusChange, onDelete
}: KanbanColumnProps) {
  return (
    <div className="flex flex-col min-w-70 max-w-70">
      <div className={`flex items-center justify-between px-3 py-2.5 rounded-xl mb-3 ${color}`}>
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-xs font-bold bg-white bg-opacity-60 px-2 py-0.5 rounded-full">
          {projects.length}
        </span>
      </div>

      <div className="flex flex-col gap-3 flex-1">
        {projects.length === 0 ? (
          <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center">
            <p className="text-xs text-gray-400">Nenhum projeto</p>
          </div>
        ) : (
          projects.map(project => (
            <KanbanCard
              key={project.id}
              project={project}
              onStatusChange={onStatusChange}
              onDelete={onDelete}
              nextStatus={nextStatus}
              nextStatusLabel={nextStatusLabel}
            />
          ))
        )}
      </div>
    </div>
  )
}