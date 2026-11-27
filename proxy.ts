import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/proxy'

export async function proxy(request: NextRequest) {
  const { response, user } = await updateSession(request)
  const pathname = request.nextUrl.pathname

  if (pathname === '/workspace' && !user) {
    const signInUrl = request.nextUrl.clone()
    signInUrl.pathname = '/'
    signInUrl.search = ''
    signInUrl.searchParams.set('next', '/workspace')
    return NextResponse.redirect(signInUrl)
  }

  if (pathname === '/' && user) {
    const workspaceUrl = request.nextUrl.clone()
    workspaceUrl.pathname = '/workspace'
    workspaceUrl.search = ''
    return NextResponse.redirect(workspaceUrl)
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
