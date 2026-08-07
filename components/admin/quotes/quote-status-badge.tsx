interface QuoteStatusBadgeProps {
  status: string
}

const config: Record<string, { label: string; className: string }> = {
  NOVO:       { label: '🆕 Novo',        className: 'bg-blue-100 text-blue-700' },
  EM_ANALISE: { label: '🔍 Em análise',  className: 'bg-yellow-100 text-yellow-700' },
  ENVIADO:    { label: '📤 Enviado',     className: 'bg-purple-100 text-purple-700' },
  APROVADO:   { label: '✅ Aprovado',    className: 'bg-green-100 text-green-700' },
  RECUSADO:   { label: '❌ Recusado',    className: 'bg-red-100 text-red-700' },
  EXPIRADO:   { label: '⏰ Expirado',    className: 'bg-gray-100 text-gray-500' },
}

export default function QuoteStatusBadge({ status }: QuoteStatusBadgeProps) {
  const { label, className } = config[status] || { label: status, className: 'bg-gray-100 text-gray-600' }
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${className}`}>
      {label}
    </span>
  )
}