import FinanceiroTable from '@/components/admin/financial/transaction-table'

export const metadata = { title: 'Financeiro | Fire Safe' }

export default function FinanceiroPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Financeiro</h1>
        <p className="text-sm text-gray-500 mt-1">Controle de receitas e despesas</p>
      </div>
      <FinanceiroTable />
    </div>
  )
}