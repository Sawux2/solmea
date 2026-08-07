// proxy.ts
import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const role = req.nextauth.token?.role as string
    const isAdminRoute = req.nextUrl.pathname.startsWith('/admin')
    const allowedRoles = ['SUPER_ADMIN', 'ADMIN', 'VENDEDOR', 'TECNICO', 'FINANCEIRO']

    if (isAdminRoute && !allowedRoles.includes(role)) {
      return NextResponse.redirect(new URL('/acesso-negado', req.url))
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
)

export const config = {
  matcher: ['/admin/:path*'],
}