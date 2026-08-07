// lib/quote-template.ts
// Template HTML profissional do orçamento

import { CompanySettings } from './settings'

interface QuoteItem {
  name: string
  quantity: number
  unitPrice: number | null
  notes: string | null
}

interface Customer {
  name: string
  companyName: string | null
  cpfCnpj: string | null
  email: string | null
  phone: string | null
  whatsapp: string | null
  addressStreet: string | null
  addressNumber: string | null
  addressComplement: string | null
  addressNeighborhood: string | null
  addressCity: string | null
  addressState: string | null
  addressZip: string | null
}

interface QuoteData {
  quoteNumber: string
  description: string | null
  estimatedValue: number | null
  finalValue: number | null
  validUntil: Date | null
  notes: string | null
  createdAt: Date
  items: QuoteItem[]
  customer: Customer
}

function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('pt-BR')
}

export function generateQuoteHTML(quote: QuoteData, settings: CompanySettings): string {
  const primaryColor = settings.company_primary_color || '#CC2200'
  const companyName = settings.company_name || 'Empresa'
  const tradeName = settings.company_tradename || ''
  const logoUrl = settings.company_logo_url || ''

  // Calcula total dos itens
  const totalItems = quote.items.reduce((sum, item) => {
    return sum + ((item.quantity || 1) * (item.unitPrice || 0))
  }, 0)

  const finalValue = quote.finalValue || quote.estimatedValue || totalItems

  // Endereço da empresa
  const companyAddress = [
    settings.company_address_street,
    settings.company_address_number,
    settings.company_address_complement,
    settings.company_address_neighborhood,
    settings.company_address_city && settings.company_address_state
      ? `${settings.company_address_city} — ${settings.company_address_state}`
      : settings.company_address_city || settings.company_address_state,
    settings.company_address_zip ? `CEP: ${settings.company_address_zip}` : '',
  ].filter(Boolean).join(', ')

  // Endereço do cliente
  const customerAddress = [
    quote.customer.addressStreet,
    quote.customer.addressNumber,
    quote.customer.addressComplement,
    quote.customer.addressNeighborhood,
    quote.customer.addressCity && quote.customer.addressState
      ? `${quote.customer.addressCity} — ${quote.customer.addressState}`
      : quote.customer.addressCity || quote.customer.addressState,
  ].filter(Boolean).join(', ')

  // Rodapé com validade dinâmica
  const footerText = (settings.quote_footer_notes || '')
    .replace('{validity_days}', settings.quote_validity_days || '30')

  // Itens da tabela
  const itemsRows = quote.items.length > 0
    ? quote.items.map((item, i) => `
        <tr style="background: ${i % 2 === 0 ? '#ffffff' : '#f9fafb'}">
          <td style="padding: 10px 12px; border-bottom: 1px solid #e5e7eb; color: #374151;">
            <strong>${item.name}</strong>
            ${item.notes ? `<br><span style="font-size: 11px; color: #9ca3af;">${item.notes}</span>` : ''}
          </td>
          <td style="padding: 10px 12px; border-bottom: 1px solid #e5e7eb; text-align: center; color: #374151;">${item.quantity}</td>
          <td style="padding: 10px 12px; border-bottom: 1px solid #e5e7eb; text-align: right; color: #374151;">
            ${item.unitPrice ? `R$ ${formatCurrency(item.unitPrice)}` : '—'}
          </td>
          <td style="padding: 10px 12px; border-bottom: 1px solid #e5e7eb; text-align: right; font-weight: 600; color: #111827;">
            ${item.unitPrice ? `R$ ${formatCurrency((item.quantity || 1) * item.unitPrice)}` : '—'}
          </td>
        </tr>
      `).join('')
    : `<tr><td colspan="4" style="padding: 20px; text-align: center; color: #9ca3af;">Nenhum item especificado</td></tr>`

  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Orçamento ${quote.quoteNumber}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Arial', sans-serif;
      font-size: 13px;
      color: #1f2937;
      background: #ffffff;
      padding: 40px;
      line-height: 1.5;
    }
    .page { max-width: 800px; margin: 0 auto; }

    /* HEADER */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 32px;
      padding-bottom: 24px;
      border-bottom: 3px solid ${primaryColor};
    }
    .company-info { flex: 1; }
    .company-logo {
      max-height: 70px;
      max-width: 200px;
      object-fit: contain;
      margin-bottom: 8px;
    }
    .company-name {
      font-size: 18px;
      font-weight: 700;
      color: ${primaryColor};
      margin-bottom: 2px;
    }
    .company-tradename {
      font-size: 13px;
      color: #6b7280;
      margin-bottom: 6px;
    }
    .company-details {
      font-size: 11px;
      color: #6b7280;
      line-height: 1.8;
    }
    .quote-badge {
      text-align: right;
      min-width: 200px;
    }
    .quote-label {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 2px;
      color: #9ca3af;
      margin-bottom: 4px;
    }
    .quote-number {
      font-size: 24px;
      font-weight: 800;
      color: ${primaryColor};
      margin-bottom: 8px;
    }
    .quote-date {
      font-size: 11px;
      color: #6b7280;
      line-height: 1.8;
    }
    .validity-badge {
      display: inline-block;
      background: ${primaryColor}20;
      color: ${primaryColor};
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 600;
      margin-top: 4px;
    }

    /* SEÇÕES */
    .section {
      margin-bottom: 24px;
    }
    .section-title {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: #9ca3af;
      font-weight: 700;
      margin-bottom: 10px;
      padding-bottom: 6px;
      border-bottom: 1px solid #f3f4f6;
    }

    /* CLIENTE + DESCRIÇÃO lado a lado */
    .two-cols {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 24px;
    }
    .info-box {
      background: #f9fafb;
      border-radius: 8px;
      padding: 14px 16px;
    }
    .info-label {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #9ca3af;
      font-weight: 700;
      margin-bottom: 6px;
    }
    .info-value {
      font-size: 13px;
      color: #1f2937;
      font-weight: 600;
      margin-bottom: 2px;
    }
    .info-sub {
      font-size: 11px;
      color: #6b7280;
      line-height: 1.7;
    }

    /* TABELA DE ITENS */
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 0;
    }
    thead tr {
      background: ${primaryColor};
    }
    thead th {
      padding: 10px 12px;
      text-align: left;
      color: white;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    thead th:nth-child(2) { text-align: center; }
    thead th:nth-child(3), thead th:nth-child(4) { text-align: right; }

    /* TOTAIS */
    .totals {
      background: #f9fafb;
      padding: 16px;
      border-radius: 0 0 8px 8px;
      border-top: 2px solid #e5e7eb;
    }
    .total-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 4px 0;
      font-size: 13px;
      color: #6b7280;
    }
    .total-final {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 0 0;
      margin-top: 6px;
      border-top: 1px solid #e5e7eb;
      font-size: 16px;
      font-weight: 800;
      color: ${primaryColor};
    }

    /* CONDIÇÕES */
    .conditions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 24px;
    }
    .condition-box {
      background: #f9fafb;
      border-radius: 8px;
      padding: 14px 16px;
    }

    /* OBSERVAÇÕES */
    .notes-box {
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-radius: 8px;
      padding: 14px 16px;
      margin-bottom: 24px;
    }

    /* ASSINATURA */
    .signature {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 40px;
      margin-top: 40px;
      padding-top: 20px;
    }
    .signature-line {
      border-top: 1px solid #d1d5db;
      padding-top: 8px;
      text-align: center;
    }
    .signature-label {
      font-size: 11px;
      color: #6b7280;
    }

    /* RODAPÉ */
    .footer {
      margin-top: 32px;
      padding-top: 16px;
      border-top: 1px solid #e5e7eb;
      font-size: 10px;
      color: #9ca3af;
      text-align: center;
      line-height: 1.6;
    }
    .footer-accent {
      color: ${primaryColor};
      font-weight: 600;
    }
  </style>
</head>
<body>
<div class="page">

  <!-- HEADER: EMPRESA + NÚMERO -->
  <div class="header">
    <div class="company-info">
      ${logoUrl ? `<img src="${logoUrl}" alt="Logo" class="company-logo" />` : ''}
      <div class="company-name">${companyName}</div>
      ${tradeName ? `<div class="company-tradename">${tradeName}</div>` : ''}
      <div class="company-details">
        ${settings.company_cnpj ? `CNPJ: ${settings.company_cnpj}<br>` : ''}
        ${companyAddress ? `${companyAddress}<br>` : ''}
        ${settings.company_phone ? `Tel: ${settings.company_phone}` : ''}
        ${settings.company_whatsapp ? ` | WhatsApp: ${settings.company_whatsapp}` : ''}
        ${settings.company_email ? `<br>${settings.company_email}` : ''}
        ${settings.company_website ? `<br>${settings.company_website}` : ''}
      </div>
    </div>
    <div class="quote-badge">
      <div class="quote-label">Proposta Comercial</div>
      <div class="quote-number">${quote.quoteNumber}</div>
      <div class="quote-date">
        Emitido em: ${formatDate(quote.createdAt)}<br>
        ${quote.validUntil
          ? `<span class="validity-badge">Válido até ${formatDate(quote.validUntil)}</span>`
          : `<span class="validity-badge">Válido por ${settings.quote_validity_days || '30'} dias</span>`
        }
      </div>
    </div>
  </div>

  <!-- CLIENTE + DESCRIÇÃO -->
  <div class="two-cols">
    <div>
      <div class="section-title">Destinatário</div>
      <div class="info-box">
        <div class="info-value">${quote.customer.name}</div>
        ${quote.customer.companyName ? `<div class="info-sub">${quote.customer.companyName}</div>` : ''}
        ${quote.customer.cpfCnpj ? `<div class="info-sub">CNPJ/CPF: ${quote.customer.cpfCnpj}</div>` : ''}
        ${quote.customer.email ? `<div class="info-sub">${quote.customer.email}</div>` : ''}
        ${quote.customer.phone ? `<div class="info-sub">Tel: ${quote.customer.phone}</div>` : ''}
        ${customerAddress ? `<div class="info-sub" style="margin-top:4px">${customerAddress}</div>` : ''}
      </div>
    </div>
    ${quote.description ? `
    <div>
      <div class="section-title">Objeto da Proposta</div>
      <div class="info-box" style="height: 100%;">
        <div class="info-sub" style="color: #374151; font-size: 12px;">${quote.description}</div>
      </div>
    </div>
    ` : ''}
  </div>

  <!-- TABELA DE ITENS -->
  <div class="section">
    <div class="section-title">Itens e Serviços</div>
    <div style="border-radius: 8px; overflow: hidden; border: 1px solid #e5e7eb;">
      <table>
        <thead>
          <tr>
            <th style="width: 50%;">Descrição</th>
            <th style="width: 10%;">Qtd</th>
            <th style="width: 20%;">Valor Unit.</th>
            <th style="width: 20%;">Total</th>
          </tr>
        </thead>
        <tbody>
          ${itemsRows}
        </tbody>
      </table>
      <div class="totals">
        ${quote.items.length > 0 && totalItems !== finalValue ? `
        <div class="total-row">
          <span>Subtotal dos itens</span>
          <span>R$ ${formatCurrency(totalItems)}</span>
        </div>
        ` : ''}
        <div class="total-final">
          <span>VALOR TOTAL DA PROPOSTA</span>
          <span>R$ ${formatCurrency(finalValue)}</span>
        </div>
      </div>
    </div>
  </div>

  <!-- CONDIÇÕES -->
  <div class="section">
    <div class="section-title">Condições Comerciais</div>
    <div class="conditions">
      <div class="condition-box">
        <div class="info-label">Condições de Pagamento</div>
        <div class="info-sub" style="color: #374151;">${settings.quote_payment_terms || 'A combinar'}</div>
      </div>
      <div class="condition-box">
        <div class="info-label">Validade desta Proposta</div>
        <div class="info-sub" style="color: ${primaryColor}; font-weight: 600;">
          ${quote.validUntil
            ? `Até ${formatDate(quote.validUntil)}`
            : `${settings.quote_validity_days || '30'} dias a partir da emissão`
          }
        </div>
      </div>
    </div>
  </div>

  <!-- OBSERVAÇÕES DO CLIENTE -->
  ${quote.notes ? `
  <div class="notes-box">
    <div class="info-label" style="color: #92400e;">⚠ Observações</div>
    <div class="info-sub" style="color: #374151; margin-top: 4px;">${quote.notes}</div>
  </div>
  ` : ''}

  <!-- ASSINATURA -->
  <div class="signature">
    <div class="signature-line">
      <div class="signature-label">
        ${companyName}<br>
        ${settings.company_cnpj ? `CNPJ: ${settings.company_cnpj}` : ''}
      </div>
    </div>
    <div class="signature-line">
      <div class="signature-label">
        ${quote.customer.name}<br>
        ${quote.customer.cpfCnpj ? `CNPJ/CPF: ${quote.customer.cpfCnpj}` : 'Cliente'}
      </div>
    </div>
  </div>

  <!-- RODAPÉ -->
  <div class="footer">
    ${footerText ? `<p>${footerText}</p><br>` : ''}
    <p>
      <span class="footer-accent">${companyName}</span>
      ${settings.company_cnpj ? ` · CNPJ ${settings.company_cnpj}` : ''}
      ${settings.company_phone ? ` · ${settings.company_phone}` : ''}
      ${settings.company_email ? ` · ${settings.company_email}` : ''}
      ${settings.company_website ? ` · ${settings.company_website}` : ''}
    </p>
    <p style="margin-top: 4px;">Documento gerado em ${formatDate(new Date())} às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>
  </div>

</div>
</body>
</html>
  `
}