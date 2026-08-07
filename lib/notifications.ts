// lib/notifications.ts

// ─── EMAIL (Resend) ───────────────────────────────────────────────
export async function sendExpirationEmail({
  to,
  customerName,
  documentName,
  documentType,
  expirationDate,
  daysUntilExpiry,
}: {
  to: string
  customerName: string
  documentName: string
  documentType: string
  expirationDate: Date
  daysUntilExpiry: number
}) {
  const resendKey = process.env.RESEND_API_KEY
  if (!resendKey) return { success: false, error: 'RESEND_API_KEY não configurada' }

  const isExpired = daysUntilExpiry < 0
  const subject = isExpired
    ? `⚠️ Documento VENCIDO: ${documentName} — ${customerName}`
    : `⏰ Documento vence em ${daysUntilExpiry} dia(s): ${documentName}`

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: ${isExpired ? '#dc2626' : '#f59e0b'}; padding: 20px; border-radius: 8px 8px 0 0;">
        <h2 style="color: white; margin: 0;">
          ${isExpired ? '⚠️ Documento Vencido' : '⏰ Documento Próximo do Vencimento'}
        </h2>
      </div>
      <div style="background: #f9fafb; padding: 24px; border: 1px solid #e5e7eb; border-radius: 0 0 8px 8px;">
        <p style="color: #374151;">Olá! Este é um aviso automático sobre um documento:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
          <tr>
            <td style="padding: 8px; font-weight: bold; color: #6b7280; width: 40%;">Cliente:</td>
            <td style="padding: 8px; color: #111827;">${customerName}</td>
          </tr>
          <tr style="background: white;">
            <td style="padding: 8px; font-weight: bold; color: #6b7280;">Documento:</td>
            <td style="padding: 8px; color: #111827;">${documentName}</td>
          </tr>
          <tr>
            <td style="padding: 8px; font-weight: bold; color: #6b7280;">Tipo:</td>
            <td style="padding: 8px; color: #111827;">${documentType}</td>
          </tr>
          <tr style="background: white;">
            <td style="padding: 8px; font-weight: bold; color: #6b7280;">Vencimento:</td>
            <td style="padding: 8px; color: ${isExpired ? '#dc2626' : '#d97706'}; font-weight: bold;">
              ${new Date(expirationDate).toLocaleDateString('pt-BR')}
              ${isExpired ? ' (VENCIDO)' : ` (em ${daysUntilExpiry} dia(s))`}
            </td>
          </tr>
        </table>
        <p style="color: #6b7280; font-size: 13px; margin-top: 16px;">
          Acesse o painel para tomar as providências necessárias.
        </p>
      </div>
    </div>
  `

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${resendKey}`,
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM_EMAIL || 'alertas@extinauto.com.br',
      to,
      subject,
      html,
    }),
  })

  return res.ok ? { success: true } : { success: false, error: await res.text() }
}

// ─── WHATSAPP (Z-API) ─────────────────────────────────────────────
// Para usar Z-API: configure ZAPI_INSTANCE_ID e ZAPI_TOKEN no .env
// Docs: https://developer.z-api.io
export async function sendWhatsAppAlert({
  phone,
  customerName,
  documentName,
  documentType,
  expirationDate,
  daysUntilExpiry,
}: {
  phone: string
  customerName: string
  documentName: string
  documentType: string
  expirationDate: Date
  daysUntilExpiry: number
}) {
  const instanceId = process.env.ZAPI_INSTANCE_ID
  const token = process.env.ZAPI_TOKEN

  if (!instanceId || !token) {
    console.warn('Z-API não configurada. Pule ou configure ZAPI_INSTANCE_ID e ZAPI_TOKEN no .env')
    return { success: false, error: 'Z-API não configurada' }
  }

  const isExpired = daysUntilExpiry < 0
  const message = isExpired
    ? `⚠️ *DOCUMENTO VENCIDO*\n\nCliente: ${customerName}\nDocumento: ${documentName} (${documentType})\nVenceu em: ${new Date(expirationDate).toLocaleDateString('pt-BR')}\n\nAcesse o painel para renovar.`
    : `⏰ *DOCUMENTO PRÓXIMO DO VENCIMENTO*\n\nCliente: ${customerName}\nDocumento: ${documentName} (${documentType})\nVencimento: ${new Date(expirationDate).toLocaleDateString('pt-BR')} (em ${daysUntilExpiry} dia(s))\n\nAcesse o painel para providenciar a renovação.`

  // Formata telefone: remove não-números, garante DDI 55
  const formattedPhone = phone.replace(/\D/g, '').replace(/^0/, '')
  const phoneWithDDI = formattedPhone.startsWith('55') ? formattedPhone : `55${formattedPhone}`

  const res = await fetch(
    `https://api.z-api.io/instances/${instanceId}/token/${token}/send-text`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: phoneWithDDI, message }),
    }
  )

  return res.ok ? { success: true } : { success: false, error: await res.text() }
}