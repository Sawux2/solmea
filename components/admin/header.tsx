'use client'

import { signOut, useSession } from 'next-auth/react'
import { LogOut, User, ChevronDown, Bell } from 'lucide-react'
import { useState, useEffect } from 'react'
import Link from 'next/link'

const typeLabels: Record<string, string> = {
  VISTORIA:    '🔍 Vistoria',
  INSTALACAO:  '🔧 Instalação',
  TREINAMENTO: '📚 Treinamento',
  REUNIAO:     '🤝 Reunião',
  ENTREGA:     '📦 Entrega',
  OUTROS:      '📋 Outros',
}

interface Appointment {
  id: string
  type: string
  scheduledAt: string
  status: string
  customer: { name: string }
}

interface AlertData {
  vencidos:          { id: string; name: string; customer: { name: string } }[]
  em7dias:           { id: string; name: string; customer: { name: string } }[]
  em30dias:          { id: string; name: string; customer: { name: string } }[]
  agendamentosHoje:  Appointment[]
  totalAlertas:      number
}

export default function AdminHeader() {
  const { data: session } = useSession()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [alertsOpen, setAlertsOpen]     = useState(false)
  const [alerts, setAlerts]             = useState<AlertData | null>(null)

  useEffect(() => {
    fetch('/api/alertas/vencimentos')
      .then(r => r.json())
      .then(d => setAlerts(d))
      .catch(() => null)
  }, [])

  const totalAlertas = alerts?.totalAlertas || 0

  const roleLabel: Record<string, string> = {
    SUPER_ADMIN: 'Super Admin',
    ADMIN:       'Administrador',
    VENDEDOR:    'Vendedor',
    TECNICO:     'Técnico',
    FINANCEIRO:  'Financeiro',
    CLIENTE:     'Cliente',
  }

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-10">

      {/* Lado esquerdo */}
      <div>
        <p className="text-sm font-semibold text-gray-800">
          Bom dia, {session?.user?.name?.split(' ')[0]} 👋
        </p>
        <p className="text-xs text-gray-400">
          {new Date().toLocaleDateString('pt-BR', {
            weekday: 'long', day: 'numeric', month: 'long'
          })}
        </p>
      </div>

      {/* Lado direito */}
      <div className="flex items-center gap-3">

        {/* ── SINO DE ALERTAS ── */}
        <div className="relative">
          <button
            onClick={() => { setAlertsOpen(o => !o); setDropdownOpen(false) }}
            className="relative w-9 h-9 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-500 transition-colors"
          >
            <Bell className="w-5 h-5" />
            {totalAlertas > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                {totalAlertas > 9 ? '9+' : totalAlertas}
              </span>
            )}
          </button>

          {alertsOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setAlertsOpen(false)} />
              <div className="absolute right-0 top-11 z-20 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">

                <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                  <p className="font-semibold text-gray-800 text-sm">Notificações</p>
                  {totalAlertas > 0 && (
                    <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">
                      {totalAlertas} pendente{totalAlertas !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                <div className="max-h-96 overflow-y-auto">
                  {!alerts || totalAlertas === 0 ? (
                    <div className="px-4 py-8 text-center text-sm text-gray-400">
                      ✅ Tudo em dia!
                    </div>
                  ) : (
                    <>
                      {/* ── Agendamentos de hoje ── */}
                      {alerts.agendamentosHoje.length > 0 && (
                        <div>
                          <p className="px-4 py-2 text-xs font-semibold text-blue-700 bg-blue-50">
                            📅 AGENDA DE HOJE ({alerts.agendamentosHoje.length})
                          </p>
                          {alerts.agendamentosHoje.map(a => (
                            <Link key={a.id} href="/admin/agenda"
                              onClick={() => setAlertsOpen(false)}
                              className="flex items-start gap-2 px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50">
                              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                              <div>
                                <p className="text-xs font-medium text-gray-900">
                                  {typeLabels[a.type] || a.type}
                                </p>
                                <p className="text-xs text-gray-400">
                                  {a.customer.name} · {new Date(a.scheduledAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                </p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      )}

                      {/* ── Documentos vencidos ── */}
                      {alerts.vencidos.length > 0 && (
                        <div>
                          <p className="px-4 py-2 text-xs font-semibold text-red-600 bg-red-50">
                            ⚠ DOCUMENTOS VENCIDOS ({alerts.vencidos.length})
                          </p>
                          {alerts.vencidos.map(doc => (
                            <Link key={doc.id} href="/admin/documentos?status=vencido"
                              onClick={() => setAlertsOpen(false)}
                              className="flex items-start gap-2 px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50">
                              <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                              <div>
                                <p className="text-xs font-medium text-gray-900">{doc.name}</p>
                                <p className="text-xs text-gray-400">{doc.customer.name}</p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      )}

                      {/* ── Vencem em 7 dias ── */}
                      {alerts.em7dias.length > 0 && (
                        <div>
                          <p className="px-4 py-2 text-xs font-semibold text-orange-600 bg-orange-50">
                            🔥 VENCEM EM 7 DIAS ({alerts.em7dias.length})
                          </p>
                          {alerts.em7dias.map(doc => (
                            <Link key={doc.id} href="/admin/documentos?status=a_vencer"
                              onClick={() => setAlertsOpen(false)}
                              className="flex items-start gap-2 px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50">
                              <div className="w-1.5 h-1.5 rounded-full bg-orange-400 mt-1.5 shrink-0" />
                              <div>
                                <p className="text-xs font-medium text-gray-900">{doc.name}</p>
                                <p className="text-xs text-gray-400">{doc.customer.name}</p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      )}

                      {/* ── Vencem em 30 dias ── */}
                      {alerts.em30dias.length > 0 && (
                        <div>
                          <p className="px-4 py-2 text-xs font-semibold text-yellow-700 bg-yellow-50">
                            ⏰ VENCEM EM 30 DIAS ({alerts.em30dias.length})
                          </p>
                          {alerts.em30dias.map(doc => (
                            <Link key={doc.id} href="/admin/documentos?status=a_vencer"
                              onClick={() => setAlertsOpen(false)}
                              className="flex items-start gap-2 px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50">
                              <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 mt-1.5 shrink-0" />
                              <div>
                                <p className="text-xs font-medium text-gray-900">{doc.name}</p>
                                <p className="text-xs text-gray-400">{doc.customer.name}</p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
                  <Link href="/admin/agenda"
                    onClick={() => setAlertsOpen(false)}
                    className="text-xs text-blue-600 hover:underline font-medium">
                    Ver agenda →
                  </Link>
                  <Link href="/admin/documentos"
                    onClick={() => setAlertsOpen(false)}
                    className="text-xs text-red-600 hover:underline font-medium">
                    Ver documentos →
                  </Link>
                </div>

              </div>
            </>
          )}
        </div>

        {/* ── PERFIL ── */}
        <div className="relative">
          <button
            onClick={() => { setDropdownOpen(o => !o); setAlertsOpen(false) }}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
              <User className="w-4 h-4 text-red-600" />
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-sm font-medium text-gray-800 leading-tight">
                {session?.user?.name}
              </p>
              <p className="text-xs text-gray-400">
                {roleLabel[session?.user?.role as string] || session?.user?.role}
              </p>
            </div>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>

          {dropdownOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)} />
              <div className="absolute right-0 top-12 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                <button
                  onClick={() => signOut({ callbackUrl: '/login' })}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sair
                </button>
              </div>
            </>
          )}
        </div>

      </div>
    </header>
  )
}