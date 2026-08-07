import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, Edit } from 'lucide-react'
import QuoteStatusBadge from '@/components/admin/quotes/quote-status-badge'
import ApproveQuoteButton from '@/components/admin/quotes/approve-quote-button'
import RefuseQuoteButton from '@/components/admin/quotes/refuse-quote-button'
import DownloadPdfButton from '@/components/admin/quotes/download-pdf-button'


export default async function OrcamentoDetalhe({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const quote = await db.quote.findUnique({
    where: { id },
    include: {
      customer: true,
      items: { include: { service: true } },
      handledBy: { select: { id: true, name: true } },
      projects: { select: { id: true, projectNumber: true, name: true, status: true } },
    }
  })

  if (!quote) notFound()

  const total = quote.items.reduce((sum, item) => {
    return sum + ((item.quantity || 1) * (item.unitPrice || 0))
  }, 0)

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin/orcamentos" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{quote.quoteNumber}</h1>
            <p className="text-sm text-gray-500">
              Cliente:{' '}
              <Link href={`/admin/clientes/${quote.customer.id}`} className="text-red-600 hover:underline">
                {quote.customer.name}
              </Link>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <QuoteStatusBadge status={quote.status} />
          <DownloadPdfButton quoteId={id} quoteNumber={quote.quoteNumber} />
          <Link
            href={`/admin/orcamentos/${id}/editar`}
            className="flex items-center gap-2 px-3 py-2 border border-gray-200 text-sm text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Edit className="w-4 h-4" /> Editar
          </Link>
        </div>
      </div>

      {/* Dados gerais */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-3">Informações Gerais</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          {quote.description && (
            <div className="col-span-2 md:col-span-3">
              <p className="text-xs text-gray-400 mb-1">Descrição</p>
              <p className="text-gray-700">{quote.description}</p>
            </div>
          )}
          {quote.estimatedValue && (
            <div>
              <p className="text-xs text-gray-400 mb-1">Valor estimado</p>
              <p className="font-semibold text-gray-900">
                R$ {quote.estimatedValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
          )}
          {quote.validUntil && (
            <div>
              <p className="text-xs text-gray-400 mb-1">Válido até</p>
              <p className="text-gray-700">{new Date(quote.validUntil).toLocaleDateString('pt-BR')}</p>
            </div>
          )}
          {quote.handledBy && (
            <div>
              <p className="text-xs text-gray-400 mb-1">Responsável</p>
              <p className="text-gray-700">{quote.handledBy.name}</p>
            </div>
          )}
          {quote.notes && (
            <div className="col-span-2 md:col-span-3">
              <p className="text-xs text-gray-400 mb-1">Observações</p>
              <p className="text-gray-700">{quote.notes}</p>
            </div>
          )}
        </div>
      </div>

      {/* Itens */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4">Itens do Orçamento</h3>
        {quote.items.length === 0 ? (
          <p className="text-sm text-gray-400">Nenhum item cadastrado</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-xs text-gray-500 border-b border-gray-100">
              <tr>
                <th className="pb-2 text-left">Descrição</th>
                <th className="pb-2 text-center">Qtd</th>
                <th className="pb-2 text-right">Valor unit.</th>
                <th className="pb-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {quote.items.map(item => (
                <tr key={item.id}>
                  <td className="py-3">
                    <p className="font-medium text-gray-800">{item.name}</p>
                    {item.notes && <p className="text-xs text-gray-400">{item.notes}</p>}
                  </td>
                  <td className="py-3 text-center text-gray-600">{item.quantity}</td>
                  <td className="py-3 text-right text-gray-600">
                    {item.unitPrice
                      ? `R$ ${item.unitPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                      : '—'}
                  </td>
                  <td className="py-3 text-right font-medium text-gray-900">
                    {item.unitPrice
                      ? `R$ ${((item.quantity || 1) * item.unitPrice).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-gray-200">
              <tr>
                <td colSpan={3} className="pt-3 text-right font-semibold text-gray-800">Total</td>
                <td className="pt-3 text-right font-bold text-gray-900 text-lg">
                  R$ {total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>

      {/* Ações */}
      {quote.status !== 'APROVADO' && quote.status !== 'RECUSADO' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4">Decisão do Orçamento</h3>
          <div className="flex gap-3">
            <ApproveQuoteButton
              quoteId={id}
              estimatedValue={quote.estimatedValue}
              customerName={quote.customer.name}
            />
            <RefuseQuoteButton quoteId={id} />
          </div>
        </div>
      )}

      {/* Projetos gerados */}
      {quote.projects.length > 0 && (
        <div className="bg-green-50 rounded-2xl border border-green-200 p-5">
          <h3 className="font-semibold text-green-800 mb-3">✅ Projeto(s) gerado(s)</h3>
          {quote.projects.map(project => (
            <Link
              key={project.id}
              href={`/admin/projetos/${project.id}`}
              className="flex items-center justify-between p-3 bg-white rounded-xl hover:shadow-sm transition-shadow"
            >
              <div>
                <p className="font-medium text-gray-900">{project.projectNumber}</p>
                <p className="text-sm text-gray-500">{project.name}</p>
              </div>
              <span className="text-xs text-gray-500">{project.status}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}