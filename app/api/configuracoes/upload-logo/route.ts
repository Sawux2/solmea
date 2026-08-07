// app/api/configuracoes/upload-logo/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { supabaseAdmin } from '@/lib/supabase'
import { db } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const formData = await req.formData()
    const file = formData.get('logo') as File

    if (!file) return NextResponse.json({ error: 'Nenhum arquivo enviado' }, { status: 400 })

    // Valida tipo
    const allowedTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Formato inválido. Use PNG, JPG, WEBP ou SVG' }, { status: 400 })
    }

    // Converte para buffer
    const buffer = await file.arrayBuffer()
    const ext = file.name.split('.').pop()
    const fileName = `logo/company-logo.${ext}`

    // Upload no Supabase Storage
    const { error: uploadError } = await supabaseAdmin.storage
      .from('company-assets')
      .upload(fileName, buffer, {
        contentType: file.type,
        upsert: true, // substitui se já existir
      })

    if (uploadError) {
      console.error('Erro no upload:', uploadError)
      return NextResponse.json({ error: 'Erro no upload' }, { status: 500 })
    }

    // Pega URL pública
    const { data: urlData } = supabaseAdmin.storage
      .from('company-assets')
      .getPublicUrl(fileName)

    const logoUrl = urlData.publicUrl

    // Salva URL no banco
    await db.siteConfig.upsert({
      where: { key: 'company_logo_url' },
      update: { value: logoUrl },
      create: { key: 'company_logo_url', value: logoUrl, type: 'string' },
    })

    return NextResponse.json({ data: { url: logoUrl } })
  } catch (error) {
    console.error('Erro no upload do logo:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}