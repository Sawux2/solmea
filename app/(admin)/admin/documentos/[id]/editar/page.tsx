import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import DocumentForm from '@/components/admin/documents/document-form'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export default async function EditarDocumentoPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const document = await db.document.findUnique({ where: { id } })
  if (!document) notFound()

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Link href="/admin/documentos" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Editar Documento</h1>
          <p className="text-sm text-gray-500">{document.name}</p>
        </div>
      </div>
      <DocumentForm
        initialData={document as unknown as Record<string, unknown>}
        documentId={document.id}
      />
    </div>
  )
}