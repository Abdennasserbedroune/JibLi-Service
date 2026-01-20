import { AppShell } from '@jibli/ui'
import type { UserRole } from '@jibli/sdk'

// Mock user data - will be replaced with actual auth in Milestone 1
const MOCK_USER = {
  id: 'mock-user-id',
  email: 'client@jibli.ma',
  role: 'customer' as UserRole,
  fullName: 'Jean Dupont',
  avatarUrl: null,
}

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  async function handleSignOut() {
    // TODO: Implement actual Supabase sign out
    window.location.href = '/auth/sign-in'
  }

  return (
    <AppShell user={MOCK_USER} onSignOut={handleSignOut}>
      {children}
    </AppShell>
  )
}
