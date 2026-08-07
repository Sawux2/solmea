// app/(admin)/admin/configuracoes/page.tsx
import SettingsForm from '@/components/admin/settings/settings-form'

export default function ConfiguracoesPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
        <p className="text-sm text-gray-500 mt-1">
          Dados da empresa usados em orçamentos, PDFs, emails e na landing page
        </p>
      </div>
      <SettingsForm />
    </div>
  )
}