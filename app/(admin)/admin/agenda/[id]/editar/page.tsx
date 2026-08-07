import { Suspense } from 'react'
import AppointmentForm from '@/components/admin/appointments/appointment-form'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { db } from '@/lib/db'
import { notFound } from 'next/navigation'

export default async function EditarAgendamentoPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const appointment = await db.appointment.findUnique({ where: { id } })
  if (!appointment) notFound()

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Link href="/admin/agenda" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Editar Agendamento</h1>
          <p className="text-sm text-gray-500">Atualize os dados do agendamento</p>
        </div>
      </div>
      <Suspense fallback={<div className="text-sm text-gray-400">Carregando...</div>}>
        <AppointmentForm
          initialData={appointment as unknown as Record<string, unknown>}
          appointmentId={id}
        />
      </Suspense>
    </div>
  )
}