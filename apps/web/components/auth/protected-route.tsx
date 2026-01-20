'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import type { UserRole } from '@jibli/sdk'
import { isPathAccessible, getRedirectPath } from '@jibli/config'
import { Skeleton } from '@/components/ui/skeleton'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRole?: UserRole
  fallback?: React.ReactNode
}

export function ProtectedRoute({
  children,
  requiredRole,
  fallback,
}: ProtectedRouteProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)
  const [userRole, setUserRole] = useState<UserRole | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function checkAuth() {
      try {
        // Check if user is authenticated and get their role
        // This will be implemented with actual Supabase auth in the auth pages
        const response = await fetch('/api/auth/me')
        const data = await response.json()

        if (!response.ok || !data.user) {
          setIsAuthenticated(false)
          router.push('/auth/sign-in')
          return
        }

        setIsAuthenticated(true)
        setUserRole(data.user.role)

        // Check if the path is accessible for the user's role
        if (!isPathAccessible(pathname, data.user.role)) {
          const redirectPath = getRedirectPath(data.user.role)
          router.push(redirectPath)
          return
        }

        // Check role requirements if specified
        if (requiredRole && data.user.role !== requiredRole) {
          const redirectPath = getRedirectPath(data.user.role)
          router.push(redirectPath)
          return
        }
      } catch (error) {
        console.error('Auth check failed:', error)
        setIsAuthenticated(false)
        router.push('/auth/sign-in')
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [pathname, router, requiredRole])

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return fallback || null
  }

  return <>{children}</>
}

/**
 * ROLE GUARD COMPONENT
 *
 * Wraps content to only show it for specific roles
 */
export function RoleGuard({
  children,
  roles,
  fallback = null,
}: {
  children: React.ReactNode
  roles: UserRole[]
  fallback?: React.ReactNode
}) {
  const [userRole, setUserRole] = useState<UserRole | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchUserRole() {
      try {
        const response = await fetch('/api/auth/me')
        const data = await response.json()
        setUserRole(data.user?.role || null)
      } catch (error) {
        console.error('Failed to fetch user role:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchUserRole()
  }, [])

  if (isLoading) {
    return <div className="h-8 w-8 animate-pulse rounded bg-muted" />
  }

  if (!userRole || !roles.includes(userRole)) {
    return <>{fallback}</>
  }

  return <>{children}</>
}
