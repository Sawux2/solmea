// app/(admin)/admin/clientes/page.tsx
import CustomerTable from '@/components/admin/customers/customer-table'

export default function ClientesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
        <p className="text-sm text-gray-500 mt-1">
          Gerencie todos os seus clientes e leads
        </p>
      </div>
      <CustomerTable />
    </div>
  )
}