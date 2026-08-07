// lib/settings.ts
// Helper central para ler configurações da empresa
// Usado em PDFs, emails, landing page, etc.

import { db } from '@/lib/db'

export interface CompanySettings {
  // Dados básicos
  company_name: string
  company_tradename: string        // nome fantasia
  company_cnpj: string
  company_email: string
  company_phone: string
  company_whatsapp: string
  company_website: string

  // Endereço
  company_address_street: string
  company_address_number: string
  company_address_complement: string
  company_address_neighborhood: string
  company_address_city: string
  company_address_state: string
  company_address_zip: string

  // Visual
  company_logo_url: string
  company_primary_color: string
  company_secondary_color: string

  // Dados fiscais
  company_ie: string               // inscrição estadual
  company_im: string               // inscrição municipal
  company_crt: string              // regime tributário

  // Configurações operacionais
  quote_validity_days: string      // validade padrão dos orçamentos
  quote_payment_terms: string      // condições de pagamento padrão
  quote_footer_notes: string       // rodapé padrão dos orçamentos

  // Redes sociais
  social_instagram: string
  social_facebook: string
  social_linkedin: string
}

// Valores padrão (usados quando ainda não configurado)
export const defaultSettings: CompanySettings = {
  company_name: 'Minha Empresa',
  company_tradename: '',
  company_cnpj: '',
  company_email: '',
  company_phone: '',
  company_whatsapp: '',
  company_website: '',
  company_address_street: '',
  company_address_number: '',
  company_address_complement: '',
  company_address_neighborhood: '',
  company_address_city: '',
  company_address_state: '',
  company_address_zip: '',
  company_logo_url: '',
  company_primary_color: '#CC2200',
  company_secondary_color: '#1A1A2E',
  company_ie: '',
  company_im: '',
  company_crt: '',
  quote_validity_days: '30',
  quote_payment_terms: 'À vista ou conforme negociação',
  quote_footer_notes: 'Orçamento válido por {validity_days} dias. Valores sujeitos a alteração sem aviso prévio.',
  social_instagram: '',
  social_facebook: '',
  social_linkedin: '',
}

// Busca TODAS as configurações do banco
export async function getSettings(): Promise<CompanySettings> {
  const configs = await db.siteConfig.findMany()

  const settings = { ...defaultSettings }

  for (const config of configs) {
    if (config.key in settings) {
      (settings as Record<string, string>)[config.key] = config.value
    }
  }

  return settings
}

// Busca uma configuração específica
export async function getSetting(key: keyof CompanySettings): Promise<string> {
  const config = await db.siteConfig.findUnique({ where: { key } })
  return config?.value ?? defaultSettings[key]
}