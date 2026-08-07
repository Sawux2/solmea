import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import ProjectForm from '@/components/admin/projects/project-form'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export default async function EditarProjetoPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const project = await db.project.findUnique({ where: { id } })
  if (!project) notFound()

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Link href={`/admin/projetos/${id}`} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Editar Projeto</h1>
          <p className="text-sm text-gray-500">{project.projectNumber}</p>
        </div>
      </div>
      <ProjectForm
        initialData={project as unknown as Record<string, unknown>}
        projectId={project.id}
      />
    </div>
  )
}