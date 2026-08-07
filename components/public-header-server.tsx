import { getSettings } from '@/lib/settings'
import PublicHeader from './public-header'

interface Props {
  showCart?: boolean
}

export default async function PublicHeaderServer({ showCart = false }: Props) {
  const s = await getSettings()
  return (
    <PublicHeader
      phone={s.company_phone         || undefined}
      whatsapp={s.company_whatsapp   || undefined}
      logoUrl={s.company_logo_url    || undefined}
      companyName={s.company_tradename || s.company_name || 'ExtinAuto'}
      showCart={showCart}
    />
  )
}