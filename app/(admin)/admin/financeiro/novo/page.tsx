import TransactionForm from '@/components/admin/financial/transaction-form'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export const metadata = { title: 'Novo Lançamento | Fire Safe' }

export default function NovoLancamentoPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <Link href="/admin/financeiro" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Novo Lançamento</h1>
          <p className="text-sm text-gray-500">Registre uma receita ou despesa</p>
        </div>
      </div>
      <TransactionForm />
    </div>
  )
}