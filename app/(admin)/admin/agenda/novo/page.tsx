import { Suspense } from 'react'
import AppointmentForm from '@/components/admin/appointments/appointment-form'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export const metadata = { title: 'Novo Agendamento | Fire Safe' }

export default async function NovoAgendamentoPage({
  searchParams,
}: {
  searchParams: Promise<{ customerId?: string; projectId?: string }>
}) {
  const { customerId, projectId } = await searchParams
  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Link href="/admin/agenda" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Novo Agendamento</h1>
          <p className="text-sm text-gray-500">Agende uma visita, instalação ou reunião</p>
        </div>
      </div>
      <Suspense fallback={<div className="text-sm text-gray-400">Carregando...</div>}>
        <AppointmentForm
          preselectedCustomerId={customerId}
          preselectedProjectId={projectId}
        />
      </Suspense>
    </div>
  )
}