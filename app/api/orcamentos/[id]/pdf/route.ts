import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/auth'
import { db } from '@/lib/db'
import { getSettings } from '@/lib/settings'
import { getBrowser } from '@/lib/pdf'
import { generateQuoteHTML } from '@/lib/quote-template'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { id } = await params

    const quote = await db.quote.findUnique({
      where: { id },
      include: {
        customer: true,
        items: { include: { service: true } },
      }
    })

    if (!quote) return NextResponse.json({ error: 'Orçamento não encontrado' }, { status: 404 })

    const settings = await getSettings()
    const html = generateQuoteHTML(quote, settings)

    const browser = await getBrowser()
    const page = await browser.newPage()

    await page.setContent(html, { waitUntil: 'networkidle0' })

    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
    })

    await browser.close()

    // Converte Uint8Array → Buffer antes de passar ao NextResponse
    const buffer = Buffer.from(pdf)

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="orcamento-${quote.quoteNumber}.pdf"`,
        'Content-Length': buffer.length.toString(),
      },
    })
  } catch (error) {
    console.error('Erro ao gerar PDF:', error)
    return NextResponse.json({ error: 'Erro ao gerar PDF' }, { status: 500 })
  }
}