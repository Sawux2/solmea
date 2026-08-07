import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import CustomerForm from '@/components/admin/customers/customer-form'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export default async function EditarClientePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const customer = await db.customer.findUnique({
    where: { id }
  })

  if (!customer) notFound()

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Link
          href={`/admin/clientes/${id}`}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Editar Cliente</h1>
          <p className="text-sm text-gray-500">{customer.name}</p>
        </div>
      </div>
      <CustomerForm
        initialData={customer as unknown as Record<string, unknown>}
        customerId={customer.id}
      />
    </div>
  )
}