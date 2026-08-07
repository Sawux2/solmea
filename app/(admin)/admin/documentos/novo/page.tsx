import DocumentForm from '@/components/admin/documents/document-form'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export default function NovoDocumentoPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Link href="/admin/documentos" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Novo Documento</h1>
          <p className="text-sm text-gray-500">Cadastre um documento com controle de vencimento</p>
        </div>
      </div>
      <DocumentForm />
    </div>
  )
}