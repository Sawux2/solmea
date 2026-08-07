import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, Edit, Phone, Mail, MapPin, Building } from 'lucide-react'

const statusColors: Record<string, string> = {
  ATIVO: 'bg-green-100 text-green-700',
  PROSPECTO: 'bg-yellow-100 text-yellow-700',
  INATIVO: 'bg-gray-100 text-gray-600',
  BLOQUEADO: 'bg-red-100 text-red-700',
}

export default async function ClientePerfilPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const customer = await db.customer.findUnique({
    where: { id },
    include: {
      orders: { orderBy: { createdAt: 'desc' }, take: 5 },
      quotes: { orderBy: { createdAt: 'desc' }, take: 5 },
      projects: { orderBy: { createdAt: 'desc' }, take: 5 },
      _count: {
        select: { orders: true, quotes: true, projects: true, documents: true }
      }
    }
  })

  if (!customer) notFound()

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin/clientes" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{customer.name}</h1>
            {customer.companyName && <p className="text-sm text-gray-500">{customer.companyName}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[customer.status]}`}>
            {customer.status}
          </span>
          <Link
            href={`/admin/clientes/${id}/editar`}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Edit className="w-4 h-4" />
            Editar
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Pedidos', value: customer._count.orders },
          { label: 'Orçamentos', value: customer._count.quotes },
          { label: 'Projetos', value: customer._count.projects },
          { label: 'Documentos', value: customer._count.documents },
        ].map(item => (
          <div key={item.label} className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm text-center">
            <p className="text-2xl font-bold text-gray-900">{item.value}</p>
            <p className="text-xs text-gray-500 mt-1">{item.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
          <h3 className="font-semibold text-gray-800">Informações de Contato</h3>
          {customer.email && (
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <Mail className="w-4 h-4 text-gray-400" />{customer.email}
            </div>
          )}
          {customer.phone && (
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <Phone className="w-4 h-4 text-gray-400" />{customer.phone}
            </div>
          )}
          {customer.cpfCnpj && (
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <Building className="w-4 h-4 text-gray-400" />{customer.cpfCnpj}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
          <h3 className="font-semibold text-gray-800">Endereço</h3>
          {customer.addressStreet ? (
            <div className="flex items-start gap-3 text-sm text-gray-600">
              <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
              <div>
                <p>{customer.addressStreet}, {customer.addressNumber}</p>
                {customer.addressComplement && <p>{customer.addressComplement}</p>}
                <p>{customer.addressNeighborhood}</p>
                <p>{customer.addressCity} — {customer.addressState}</p>
                <p>CEP: {customer.addressZip}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-400">Endereço não informado</p>
          )}
        </div>
      </div>

      {customer.notes && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-3">Observações</h3>
          <p className="text-sm text-gray-600">{customer.notes}</p>
        </div>
      )}
    </div>
  )
}