import DocumentTable from '@/components/admin/documents/document-table'

export default function DocumentosPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Documentos</h1>
        <p className="text-sm text-gray-500 mt-1">
          Gerencie AVCB, CLCB, Alvarás, Laudos e demais documentos com controle de vencimento
        </p>
      </div>
      <DocumentTable />
    </div>
  )
}