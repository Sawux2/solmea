'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Plus, Edit, Trash2, MapPin, Clock, User } from 'lucide-react'

interface Appointment {
  id: string
  type: string
  status: string
  scheduledAt: string
  durationMinutes: number
  address: string | null
  notes: string | null
  customer: { id: string; name: string; companyName: string | null }
  project: { id: string; name: string; projectNumber: string } | null
  responsible: { id: string; name: string } | null
}

const typeLabels: Record<string, string> = {
  VISTORIA:    '🔍 Vistoria',
  INSTALACAO:  '🔧 Instalação',
  TREINAMENTO: '📚 Treinamento',
  REUNIAO:     '🤝 Reunião',
  ENTREGA:     '📦 Entrega',
  OUTROS:      '📋 Outros',
}

const typeColors: Record<string, string> = {
  VISTORIA:    'bg-blue-100 text-blue-700 border-blue-200',
  INSTALACAO:  'bg-orange-100 text-orange-700 border-orange-200',
  TREINAMENTO: 'bg-purple-100 text-purple-700 border-purple-200',
  REUNIAO:     'bg-green-100 text-green-700 border-green-200',
  ENTREGA:     'bg-yellow-100 text-yellow-700 border-yellow-200',
  OUTROS:      'bg-gray-100 text-gray-700 border-gray-200',
}

const statusColors: Record<string, string> = {
  AGENDADO:     'bg-blue-100 text-blue-700',
  CONFIRMADO:   'bg-green-100 text-green-700',
  EM_ANDAMENTO: 'bg-orange-100 text-orange-700',
  CONCLUIDO:    'bg-gray-100 text-gray-500',
  CANCELADO:    'bg-red-100 text-red-600',
  REMARCADO:    'bg-yellow-100 text-yellow-700',
}

const statusLabels: Record<string, string> = {
  AGENDADO:     'Agendado',
  CONFIRMADO:   'Confirmado',
  EM_ANDAMENTO: 'Em Andamento',
  CONCLUIDO:    'Concluído',
  CANCELADO:    'Cancelado',
  REMARCADO:    'Remarcado',
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes}min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `${h}h${m}min` : `${h}h`
}

export default function AppointmentCalendar() {
  const now = new Date()
  const [currentDate, setCurrentDate] = useState(new Date(now.getFullYear(), now.getMonth(), 1))
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDay, setSelectedDay] = useState<number | null>(now.getDate())
  const [view, setView] = useState<'calendario' | 'lista'>('calendario')

  const year  = currentDate.getFullYear()
  const month = currentDate.getMonth() + 1

  const fetchAppointments = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/agendamentos?month=${month}&year=${year}`)
      const json = await res.json()
      setAppointments(json.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [month, year])

  useEffect(() => { fetchAppointments() }, [fetchAppointments])

  async function handleDelete(id: string) {
    if (!confirm('Deseja excluir este agendamento?')) return
    setAppointments(prev => prev.filter(a => a.id !== id))
    await fetch(`/api/agendamentos/${id}`, { method: 'DELETE' })
  }

  // Calendário
  const daysInMonth  = new Date(year, month, 0).getDate()
  const firstWeekday = new Date(year, month - 1, 1).getDay() // 0=Dom

  const appointmentsByDay: Record<number, Appointment[]> = {}
  appointments.forEach(a => {
    const day = new Date(a.scheduledAt).getDate()
    if (!appointmentsByDay[day]) appointmentsByDay[day] = []
    appointmentsByDay[day].push(a)
  })

  const selectedAppointments = selectedDay ? (appointmentsByDay[selectedDay] || []) : []

  const prevMonth = () => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1))
  const nextMonth = () => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1))

  const monthName = currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="bg-white rounded-2xl border border-gray-100 p-3 shadow-sm flex flex-wrap items-center gap-2">
        {/* Nav mês */}
        <div className="flex items-center gap-2">
          <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-semibold text-gray-800 capitalize min-w-36 text-center">{monthName}</span>
          <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Abas */}
        <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1 ml-auto">
          {(['calendario', 'lista'] as const).map(v => (
            <button key={v} onClick={() => setView(v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                view === v ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}>
              {v === 'calendario' ? '📅 Calendário' : '📋 Lista'}
            </button>
          ))}
        </div>

        <Link href="/admin/agenda/novo"
          className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Novo Agendamento</span>
          <span className="sm:hidden">Novo</span>
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : view === 'calendario' ? (

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* ── GRADE DO CALENDÁRIO ── */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Cabeçalho dos dias da semana */}
            <div className="grid grid-cols-7 border-b border-gray-100">
              {['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map(d => (
                <div key={d} className="py-2 text-center text-xs font-semibold text-gray-400">{d}</div>
              ))}
            </div>

            {/* Dias */}
            <div className="grid grid-cols-7">
              {/* Células vazias antes do 1º dia */}
              {Array.from({ length: firstWeekday }).map((_, i) => (
                <div key={`empty-${i}`} className="h-14 border-b border-r border-gray-50" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day     = i + 1
                const isToday = day === now.getDate() && month === now.getMonth() + 1 && year === now.getFullYear()
                const isSelected = day === selectedDay
                const dayApps = appointmentsByDay[day] || []

                return (
                  <div
                    key={day}
                    onClick={() => setSelectedDay(day === selectedDay ? null : day)}
                    className={`h-14 border-b border-r border-gray-50 p-1 cursor-pointer transition-colors ${
                      isSelected ? 'bg-red-50' : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium mb-0.5 ${
                      isToday
                        ? 'bg-red-600 text-white'
                        : isSelected
                        ? 'bg-red-100 text-red-700'
                        : 'text-gray-600'
                    }`}>
                      {day}
                    </div>
                    <div className="flex flex-col gap-0.5">
                      {dayApps.slice(0, 2).map(a => (
                        <div key={a.id}
                          className={`text-xs px-1 rounded truncate border ${typeColors[a.type] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                          {formatTime(a.scheduledAt)}
                        </div>
                      ))}
                      {dayApps.length > 2 && (
                        <div className="text-xs text-gray-400 px-1">+{dayApps.length - 2}</div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* ── DETALHE DO DIA ── */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <p className="font-semibold text-gray-800 text-sm">
                {selectedDay
                  ? `${selectedDay} de ${currentDate.toLocaleDateString('pt-BR', { month: 'long' })}`
                  : 'Selecione um dia'}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {selectedAppointments.length} agendamento{selectedAppointments.length !== 1 ? 's' : ''}
              </p>
            </div>

            <div className="overflow-y-auto max-h-96">
              {selectedAppointments.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                  <p className="text-sm">Nenhum agendamento</p>
                  <Link href={`/admin/agenda/novo`}
                    className="mt-2 inline-block text-xs text-red-600 hover:underline">
                    + Agendar neste dia
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {selectedAppointments.map(a => (
                    <AppointmentCard key={a.id} appointment={a} onDelete={handleDelete} compact />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

      ) : (

        /* ── LISTA ── */
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <p className="font-semibold text-gray-800 text-sm">
              {appointments.length} agendamento{appointments.length !== 1 ? 's' : ''} em {monthName}
            </p>
          </div>

          {appointments.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-sm">Nenhum agendamento neste mês</p>
              <Link href="/admin/agenda/novo"
                className="mt-2 inline-block text-sm text-red-600 hover:underline">
                Criar agendamento →
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {appointments.map(a => (
                <AppointmentCard key={a.id} appointment={a} onDelete={handleDelete} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Card reutilizável ──
function AppointmentCard({
  appointment: a,
  onDelete,
  compact = false,
}: {
  appointment: Appointment
  onDelete: (id: string) => void
  compact?: boolean
}) {
  return (
    <div className={`flex items-start justify-between hover:bg-gray-50 transition-colors ${compact ? 'px-4 py-3' : 'px-5 py-4'}`}>
      <div className="flex-1 min-w-0 mr-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${typeColors[a.type] || ''}`}>
            {typeLabels[a.type] || a.type}
          </span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[a.status] || ''}`}>
            {statusLabels[a.status] || a.status}
          </span>
        </div>

        <p className="text-sm font-semibold text-gray-900 mt-1">{a.customer.name}</p>

        <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1">
          <span className="flex items-center gap-1 text-xs text-gray-500">
            <Clock className="w-3 h-3" />
            {new Date(a.scheduledAt).toLocaleDateString('pt-BR')} às {formatTime(a.scheduledAt)} · {formatDuration(a.durationMinutes)}
          </span>
          {a.responsible && (
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <User className="w-3 h-3" />
              {a.responsible.name}
            </span>
          )}
          {a.address && (
            <span className="flex items-center gap-1 text-xs text-gray-400 truncate max-w-48">
              <MapPin className="w-3 h-3 shrink-0" />
              {a.address}
            </span>
          )}
        </div>

        {a.project && (
          <Link href={`/admin/projetos/${a.project.id}`}
            className="text-xs text-red-600 hover:underline mt-0.5 block">
            {a.project.projectNumber} — {a.project.name}
          </Link>
        )}
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <Link href={`/admin/agenda/${a.id}/editar`}
          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-orange-600 transition-colors">
          <Edit className="w-4 h-4" />
        </Link>
        <button onClick={() => onDelete(a.id)}
          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-red-600 transition-colors">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}