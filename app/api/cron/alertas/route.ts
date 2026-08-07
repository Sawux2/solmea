import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { sendExpirationEmail, sendWhatsAppAlert } from '@/lib/notifications'
import { getSettings } from '@/lib/settings'

export async function POST(req: NextRequest) {
  const secret = req.headers.get('authorization')
  if (secret !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const today = new Date()
  const in30days = new Date()
  in30days.setDate(today.getDate() + 30)
  const sixDaysAgo = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000)

  const documents = await db.document.findMany({
    where: {
      expirationDate: { lte: in30days },
    },
    include: {
      // Puxa só os campos que existem no model Customer
      customer: {
        select: {
          name: true,
          email: true,
          phone: true,
          whatsapp: true,
        }
      },
    },
  })

  // Filtra manualmente os que não foram alertados recentemente
  // (evita erro de tipo com alertLastSentAt no where)
  const pending = documents.filter(doc => {
    if (!doc.alertLastSentAt) return true
    return doc.alertLastSentAt < sixDaysAgo
  })

  const settings = await getSettings()
  const adminEmail = settings.company_email || ''
  const adminPhone = settings.company_whatsapp || settings.company_phone || ''

  let emailsSent = 0
  let whatsappSent = 0
  const errors: string[] = []

  for (const doc of pending) {
    if (!doc.expirationDate) continue

    const daysUntilExpiry = Math.ceil(
      (new Date(doc.expirationDate).getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    )

    const payload = {
      customerName: doc.customer.name,
      documentName: doc.name,
      documentType: String(doc.type),
      expirationDate: doc.expirationDate,
      daysUntilExpiry,
    }

    if (adminEmail) {
      const result = await sendExpirationEmail({ to: adminEmail, ...payload })
      if (result.success) emailsSent++
      else errors.push(`Email falhou: ${result.error}`)
    }

    if (adminPhone) {
      const result = await sendWhatsAppAlert({ phone: adminPhone, ...payload })
      if (result.success) whatsappSent++
      else errors.push(`WhatsApp falhou: ${result.error}`)
    }

    await db.document.update({
      where: { id: doc.id },
      data: { alertLastSentAt: new Date() },
    })
  }

  return NextResponse.json({
    processed: pending.length,
    emailsSent,
    whatsappSent,
    errors: errors.length > 0 ? errors : undefined,
  })
}

export async function GET(req: NextRequest) {
  const trigger = req.headers.get('x-admin-trigger')
  if (trigger !== 'true') {
    return NextResponse.json({ error: 'Use POST com autenticação' }, { status: 401 })
  }
  return POST(req)
}