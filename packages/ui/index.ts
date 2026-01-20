/**
 * @jibli/ui - Shared UI Component Library
 *
 * This package exports all shared UI components and layout primitives.
 * It is designed to be used across both customer/admin apps.
 */

// UI Primitives
export { Button } from './components/ui/button'
export type { ButtonProps } from './components/ui/button'

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent } from './components/ui/card'

export { Label } from './components/ui/label'

export { Avatar, AvatarImage, AvatarFallback } from './components/ui/avatar'

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
} from './components/ui/dropdown-menu'

// Layout Components
export { AppShell } from './components/layout/app-shell'

export { PageHeader } from './components/layout/page-header'
export type { PageHeaderProps } from './components/layout/page-header'

export { Section } from './components/layout/section'
export type { SectionProps } from './components/layout/section'

export { EmptyState } from './components/layout/empty-state'
export type { EmptyStateProps, EmptyStateType } from './components/layout/empty-state'

export { SkeletonList } from './components/layout/skeleton-list'
export type { SkeletonListProps } from './components/layout/skeleton-list'

export { StatCard } from './components/layout/stat-card'
export type { StatCardProps } from './components/layout/stat-card'

// Utils
export { cn } from './lib/utils'
