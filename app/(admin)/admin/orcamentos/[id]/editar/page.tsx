import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import QuoteForm from '@/components/admin/quotes/quote-form'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export default async function EditarOrcamentoPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const quote = await db.quote.findUnique({
    where: { id },
    include: { items: true }
  })

  if (!quote) notFound()

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Link href={`/admin/orcamentos/${id}`}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Editar Orçamento</h1>
          <p className="text-sm text-gray-500">{quote.quoteNumber}</p>
        </div>
      </div>
      <QuoteForm
        initialData={quote as unknown as Record<string, unknown>}
        quoteId={quote.id}
      />
    </div>
  )
}