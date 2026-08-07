import ProductForm from '@/components/admin/products/product-form'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export const metadata = { title: 'Novo Produto | Fire Safe' }

export default function NovoProdutoPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Link href="/admin/produtos"
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Novo Produto</h1>
          <p className="text-sm text-gray-500">Cadastre um produto no catálogo</p>
        </div>
      </div>
      <ProductForm />
    </div>
  )
}