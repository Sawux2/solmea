// app/api/configuracoes/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { db } from '@/lib/db'
import { getSettings } from '@/lib/settings'

// GET — Retorna todas as configurações
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const settings = await getSettings()
    return NextResponse.json({ data: settings })
  } catch (error) {
    console.error('Erro ao buscar configurações:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

// PUT — Salva/atualiza configurações (upsert em lote)
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    // Apenas admins podem alterar configurações
    const allowedRoles = ['SUPER_ADMIN', 'ADMIN']
    if (!allowedRoles.includes(session.user.role as string)) {
      return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
    }

    const body = await req.json()

    // Salva cada chave individualmente com upsert
    const upserts = Object.entries(body).map(([key, value]) =>
      db.siteConfig.upsert({
        where: { key },
        update: { value: String(value) },
        create: { key, value: String(value), type: 'string' },
      })
    )

    await Promise.all(upserts)

    return NextResponse.json({ message: 'Configurações salvas com sucesso' })
  } catch (error) {
    console.error('Erro ao salvar configurações:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}