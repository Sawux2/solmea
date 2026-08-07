export async function getBrowser() {
  if (process.env.NODE_ENV === 'production') {
    const chromium = await import('@sparticuz/chromium')
    const puppeteer = await import('puppeteer-core')

    return puppeteer.default.launch({
      args: chromium.default.args,
      // defaultViewport removido — não existe nessa versão
      executablePath: await chromium.default.executablePath(),
      headless: true,
    })
  }

  const puppeteer = await import('puppeteer')
  return puppeteer.default.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  })
}