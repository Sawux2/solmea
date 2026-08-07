import QuoteTable from '@/components/admin/quotes/quote-table'

export const metadata = { title: 'Orçamentos | Fire Safe' }

export default function OrcamentosPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Orçamentos</h1>
        <p className="text-sm text-gray-500 mt-1">Gerencie propostas e orçamentos dos clientes</p>
      </div>
      <QuoteTable />
    </div>
  )
}