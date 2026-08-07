import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, Edit, User, Calendar, MapPin, FileText } from 'lucide-react'

const statusColors: Record<string, string> = {
  BACKLOG: 'bg-gray-100 text-gray-700',
  EM_ANDAMENTO: 'bg-blue-100 text-blue-700',
  AGUARDANDO_CLIENTE: 'bg-yellow-100 text-yellow-700',
  EM_REVISAO: 'bg-purple-100 text-purple-700',
  CONCLUIDO: 'bg-green-100 text-green-700',
  CANCELADO: 'bg-red-100 text-red-700',
}

const statusLabels: Record<string, string> = {
  BACKLOG: 'Backlog',
  EM_ANDAMENTO: 'Em Andamento',
  AGUARDANDO_CLIENTE: 'Aguardando Cliente',
  EM_REVISAO: 'Em Revisão',
  CONCLUIDO: 'Concluído',
  CANCELADO: 'Cancelado',
}

const typeLabels: Record<string, string> = {
  AVCB: 'AVCB', CLCB: 'CLCB', BRIGADA_INCENDIO: 'Brigada de Incêndio',
  ALVARA_FUNCIONAMENTO: 'Alvará de Funcionamento', PROJETO_SPDA: 'Projeto SPDA',
  PROJETO_HIDRAULICO: 'Projeto Hidráulico', PROJETO_TECNICO: 'Projeto Técnico',
  SINALIZACAO: 'Sinalização', RECARGA_EXTINTOR: 'Recarga de Extintor',
  VENDA_EXTINTOR: 'Venda de Extintor', OUTROS: 'Outros',
}

export default async function ProjetoDetalhe({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const project = await db.project.findUnique({
    where: { id },
    include: {
      customer: true,
      responsible: { select: { id: true, name: true, email: true } },
      quote: { select: { id: true, quoteNumber: true, finalValue: true, estimatedValue: true } },
      documents: { orderBy: { createdAt: 'desc' } },
      appointments: {
        orderBy: { scheduledAt: 'asc' },
        include: { responsible: { select: { id: true, name: true } } }
      },
    }
  })

  if (!project) notFound()

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin/projetos" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
            </div>
            <p className="text-sm text-gray-500">{project.projectNumber} · {typeLabels[project.type]}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[project.status]}`}>
            {statusLabels[project.status]}
          </span>
          <Link
            href={`/admin/projetos/${id}/editar`}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Edit className="w-4 h-4" /> Editar
          </Link>
        </div>
      </div>

      {/* Cards de info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Cliente */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <p className="text-xs text-gray-400 mb-2">Cliente</p>
          <Link href={`/admin/clientes/${project.customer.id}`} className="hover:text-red-600 transition-colors">
            <p className="font-semibold text-gray-900">{project.customer.name}</p>
            {project.customer.companyName && <p className="text-sm text-gray-500">{project.customer.companyName}</p>}
          </Link>
        </div>

        {/* Responsável */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <p className="text-xs text-gray-400 mb-2">Responsável</p>
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-gray-400" />
            <p className="font-semibold text-gray-900">{project.responsible?.name || 'Não definido'}</p>
          </div>
        </div>

        {/* Orçamento */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <p className="text-xs text-gray-400 mb-2">Orçamento vinculado</p>
          {project.quote ? (
            <Link href={`/admin/orcamentos/${project.quote.id}`} className="hover:text-red-600 transition-colors">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-gray-400" />
                <p className="font-semibold text-gray-900">{project.quote.quoteNumber}</p>
              </div>
              <p className="text-sm text-green-600 mt-1">
                R$ {(project.quote.finalValue || project.quote.estimatedValue || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </Link>
          ) : (
            <p className="text-sm text-gray-400">Sem orçamento vinculado</p>
          )}
        </div>
      </div>

      {/* Datas + Endereço */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4">Informações do Projeto</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          {project.startDate && (
            <div className="flex items-center gap-2 text-gray-600">
              <Calendar className="w-4 h-4 text-gray-400" />
              <div>
                <p className="text-xs text-gray-400">Início</p>
                <p>{new Date(project.startDate).toLocaleDateString('pt-BR')}</p>
              </div>
            </div>
          )}
          {project.deadline && (
            <div className="flex items-center gap-2 text-gray-600">
              <Calendar className="w-4 h-4 text-gray-400" />
              <div>
                <p className="text-xs text-gray-400">Prazo</p>
                <p className={new Date(project.deadline) < new Date() ? 'text-red-600 font-medium' : ''}>
                  {new Date(project.deadline).toLocaleDateString('pt-BR')}
                </p>
              </div>
            </div>
          )}
          {project.serviceAddress && (
            <div className="flex items-center gap-2 text-gray-600">
              <MapPin className="w-4 h-4 text-gray-400" />
              <div>
                <p className="text-xs text-gray-400">Local do serviço</p>
                <p>{project.serviceAddress}</p>
              </div>
            </div>
          )}
        </div>
        {project.description && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-400 mb-1">Descrição</p>
            <p className="text-sm text-gray-700">{project.description}</p>
          </div>
        )}
      </div>

      {/* Documentos */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800">Documentos ({project.documents.length})</h3>
          <Link href={`/admin/documentos/novo?projectId=${id}&customerId=${project.customerId}`}
            className="text-xs text-red-600 hover:underline">
            + Adicionar documento
          </Link>
        </div>
        {project.documents.length === 0 ? (
          <p className="text-sm text-gray-400">Nenhum documento cadastrado</p>
        ) : (
          <div className="space-y-2">
            {project.documents.map(doc => (
              <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div>
                  <p className="text-sm font-medium text-gray-800">{doc.name}</p>
                  <p className="text-xs text-gray-400">{doc.type}</p>
                </div>
                {doc.expirationDate && (
                  <span className="text-xs text-gray-500">
                    Vence: {new Date(doc.expirationDate).toLocaleDateString('pt-BR')}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Agendamentos */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800">Agendamentos ({project.appointments.length})</h3>
          <Link href={`/admin/agendamentos/novo?projectId=${id}&customerId=${project.customerId}`}
            className="text-xs text-red-600 hover:underline">
            + Novo agendamento
          </Link>
        </div>
        {project.appointments.length === 0 ? (
          <p className="text-sm text-gray-400">Nenhum agendamento cadastrado</p>
        ) : (
          <div className="space-y-2">
            {project.appointments.map(apt => (
              <div key={apt.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div>
                  <p className="text-sm font-medium text-gray-800">{apt.type}</p>
                  <p className="text-xs text-gray-400">{apt.responsible?.name}</p>
                </div>
                <p className="text-xs text-gray-500">
                  {new Date(apt.scheduledAt).toLocaleDateString('pt-BR')} às{' '}
                  {new Date(apt.scheduledAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}