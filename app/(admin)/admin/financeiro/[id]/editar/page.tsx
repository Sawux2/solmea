import TransactionForm from '@/components/admin/financial/transaction-form'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { db } from '@/lib/db'
import { notFound } from 'next/navigation'

export default async function EditarLancamentoPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const transaction = await db.transaction.findUnique({ where: { id } })
  if (!transaction) notFound()

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <Link href="/admin/financeiro" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Editar Lançamento</h1>
          <p className="text-sm text-gray-500">Atualize os dados do lançamento</p>
        </div>
      </div>
      <TransactionForm
        initialData={transaction as unknown as Record<string, unknown>}
        transactionId={id}
      />
    </div>
  )
}