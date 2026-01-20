import { AppShell } from '@jibli/ui'
import type { UserRole } from '@jibli/sdk'

// Mock user data - will be replaced with actual auth in Milestone 1
const MOCK_USER = {
  id: 'mock-provider-id',
  email: 'provider@jibli.ma',
  role: 'provider' as UserRole,
  fullName: 'Ahmed Benali',
  avatarUrl: null,
}

export default function ProviderLayout({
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
