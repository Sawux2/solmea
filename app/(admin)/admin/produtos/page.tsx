import ProductTable from '@/components/admin/products/product-table'

export const metadata = { title: 'Produtos | Fire Safe' }

export default function ProdutosPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Produtos</h1>
        <p className="text-sm text-gray-500 mt-1">
          Gerencie o catálogo de extintores e equipamentos
        </p>
      </div>
      <ProductTable />
    </div>
  )
}