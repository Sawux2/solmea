import { Suspense } from 'react'
import AppointmentCalendar from '@/components/admin/appointments/appointment-calendar'

export const metadata = { title: 'Agenda | Fire Safe' }

export default function AgendaPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Agenda</h1>
        <p className="text-sm text-gray-500 mt-1">Gerencie vistorias, instalações e reuniões</p>
      </div>
      <Suspense fallback={<div className="text-sm text-gray-400">Carregando...</div>}>
        <AppointmentCalendar />
      </Suspense>
    </div>
  )
}