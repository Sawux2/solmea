'use client'

import { useState, useEffect } from 'react'
import { Bell } from 'lucide-react'
import Link from 'next/link'

interface AlertData {
  vencidos: { id: string; name: string; customer: { name: string } }[]
  em7dias: { id: string; name: string; customer: { name: string } }[]
  em30dias: { id: string; name: string; customer: { name: string } }[]
  totalAlertas: number
}

export default function HeaderAlerts() {
  const [open, setOpen] = useState(false)
  const [alerts, setAlerts] = useState<AlertData | null>(null)

  useEffect(() => {
    fetch('/api/alertas/vencimentos')
      .then(r => r.json())
      .then(d => setAlerts(d))
      .catch(() => null)
  }, [])

  const total = alerts?.totalAlertas || 0

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="relative p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition-colors"
      >
        <Bell className="w-5 h-5" />
        {total > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
            {total > 9 ? '9+' : total}
          </span>
        )}
      </button>

      {open && (
        <>
          {/* Overlay para fechar */}
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-10 z-20 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <p className="font-semibold text-gray-800 text-sm">Alertas de Vencimento</p>
              {total > 0 && (
                <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">
                  {total} pendente{total !== 1 ? 's' : ''}
                </span>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto">
              {!alerts || total === 0 ? (
                <div className="px-4 py-6 text-center text-sm text-gray-400">
                  ✅ Nenhum documento vencendo
                </div>
              ) : (
                <>
                  {alerts.vencidos.length > 0 && (
                    <div>
                      <p className="px-4 py-2 text-xs font-semibold text-red-600 bg-red-50">
                        ⚠ VENCIDOS ({alerts.vencidos.length})
                      </p>
                      {alerts.vencidos.map(doc => (
                        <Link key={doc.id} href="/admin/documentos?status=vencido"
                          onClick={() => setOpen(false)}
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

                  {alerts.em7dias.length > 0 && (
                    <div>
                      <p className="px-4 py-2 text-xs font-semibold text-orange-600 bg-orange-50">
                        🔥 VENCEM EM 7 DIAS ({alerts.em7dias.length})
                      </p>
                      {alerts.em7dias.map(doc => (
                        <Link key={doc.id} href="/admin/documentos?status=a_vencer"
                          onClick={() => setOpen(false)}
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

                  {alerts.em30dias.length > 0 && (
                    <div>
                      <p className="px-4 py-2 text-xs font-semibold text-yellow-700 bg-yellow-50">
                        ⏰ VENCEM EM 30 DIAS ({alerts.em30dias.length})
                      </p>
                      {alerts.em30dias.map(doc => (
                        <Link key={doc.id} href="/admin/documentos?status=a_vencer"
                          onClick={() => setOpen(false)}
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

            <div className="px-4 py-3 border-t border-gray-100">
              <Link href="/admin/documentos"
                onClick={() => setOpen(false)}
                className="text-xs text-red-600 hover:underline font-medium">
                Ver todos os documentos →
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  )
}