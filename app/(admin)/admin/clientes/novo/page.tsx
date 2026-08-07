// app/(admin)/admin/clientes/novo/page.tsx
import CustomerForm from '@/components/admin/customers/customer-form'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export default function NovoClientePage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/clientes"
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Novo Cliente</h1>
          <p className="text-sm text-gray-500">Preencha os dados do novo cliente</p>
        </div>
      </div>
      <CustomerForm />
    </div>
  )
}