// Badge de status de vencimento — reutilizado em tabela e detalhes

interface ExpiryBadgeProps {
  expirationDate: string | Date | null
  showDate?: boolean
}

export default function ExpiryBadge({ expirationDate, showDate = true }: ExpiryBadgeProps) {
  if (!expirationDate) {
    return <span className="text-xs text-gray-400">Sem validade</span>
  }

  const today = new Date()
  const expiry = new Date(expirationDate)
  const daysUntil = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  const dateStr = expiry.toLocaleDateString('pt-BR')

  if (daysUntil < 0) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 bg-red-100 px-2 py-0.5 rounded-full">
        ⚠ Vencido {showDate && `· ${dateStr}`}
      </span>
    )
  }
  if (daysUntil <= 7) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-orange-700 bg-orange-100 px-2 py-0.5 rounded-full">
        🔥 Vence em {daysUntil}d {showDate && `· ${dateStr}`}
      </span>
    )
  }
  if (daysUntil <= 30) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded-full">
        ⏰ {daysUntil} dias {showDate && `· ${dateStr}`}
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
      ✓ Vigente {showDate && `· ${dateStr}`}
    </span>
  )
}