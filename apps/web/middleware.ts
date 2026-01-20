import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { isPathAccessible, getRedirectPath } from '@jibli/config'
import type { UserRole } from '@jibli/sdk'

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return req.cookies.get(name)?.value
        },
        set(name: string, value: string, options: any) {
          res.cookies.set({
            name,
            value,
            ...options,
          })
        },
        remove(name: string, options: any) {
          res.cookies.set({
            name,
            value: '',
            ...options,
          })
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const pathname = req.next.pathname

  // Allow access to public routes
  const publicRoutes = ['/', '/auth/sign-in', '/auth/sign-up']
  if (publicRoutes.some((route) => pathname.startsWith(route))) {
    return res
  }

  // If not authenticated, redirect to sign-in
  if (!user) {
    return NextResponse.redirect(new URL('/auth/sign-in', req.url))
  }

  // Fetch user role from profiles table
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  const userRole = profile?.role as UserRole

  // If path is not accessible for the user's role, redirect to role's home
  if (userRole && !isPathAccessible(pathname, userRole)) {
    const redirectPath = getRedirectPath(userRole)
    return NextResponse.redirect(new URL(redirectPath, req.url))
  }

  return res
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - api (API routes)
     */
    '/((?!_next/static|_next/image|favicon.ico|api).*)',
  ],
}
