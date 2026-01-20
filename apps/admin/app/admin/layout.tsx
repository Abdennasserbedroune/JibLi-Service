import { AppShell } from '@jibli/ui'
import type { UserRole } from '@jibli/sdk'

// Mock admin user - will be replaced with actual auth in Milestone 1
const MOCK_ADMIN_USER = {
  id: 'mock-admin-id',
  email: 'admin@jibli.ma',
  role: 'admin' as UserRole,
  fullName: 'Administrateur',
  avatarUrl: null,
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  async function handleSignOut() {
    // TODO: Implement actual Supabase sign out
    window.location.href = '/auth/sign-in'
  }

  return (
    <AppShell user={MOCK_ADMIN_USER} onSignOut={handleSignOut}>
      {children}
    </AppShell>
  )
}
