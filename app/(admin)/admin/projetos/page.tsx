import KanbanBoard from '@/components/admin/projects/kanban-board'

export default function ProjetosPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Projetos</h1>
        <p className="text-sm text-gray-500 mt-1">
          Gerencie o andamento dos projetos — arraste os cards ou use o botão para avançar o status
        </p>
      </div>
      <KanbanBoard />
    </div>
  )
}