import * as React from "react"
import { Package, FileText, Users, Search, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type EmptyStateType =
  | 'generic'
  | 'jobs'
  | 'offers'
  | 'providers'
  | 'services'
  | 'error'
  | 'not-found'

export interface EmptyStateProps {
  type?: EmptyStateType
  title?: string
  description?: string
  action?: {
    label: string
    onClick: () => void
    variant?: 'default' | 'outline' | 'ghost' | 'secondary'
  }
  className?: string
}

const iconMap: Record<EmptyStateType, React.ComponentType<{ className?: string }>> = {
  generic: Package,
  jobs: FileText,
  offers: FileText,
  providers: Users,
  services: Search,
  error: AlertCircle,
  'not-found': Search,
}

const defaultTitleMap: Record<EmptyStateType, string> = {
  generic: "Aucune donnée disponible",
  jobs: "Aucune mission pour le moment",
  offers: "Aucune nouvelle offre",
  providers: "Aucun prestataire disponible",
  services: "Aucun service trouvé",
  error: "Une erreur s'est produite",
  'not-found': "Élément non trouvé",
}

const defaultDescriptionMap: Record<EmptyStateType, string> = {
  generic: "Il n'y a rien à afficher pour le moment.",
  jobs: "Vous n'avez pas encore de missions. Créez votre première demande.",
  offers: "Vous n'avez pas reçu d'offres récentes.",
  providers: "Aucun prestataire ne correspond à votre recherche.",
  services: "Aucun service ne correspond à votre recherche.",
  error: "Un problème inattendu s'est produit. Veuillez réessayer.",
  'not-found': "L'élément que vous recherchez n'existe pas ou a été supprimé.",
}

export function EmptyState({
  type = 'generic',
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  const Icon = iconMap[type]
  const displayTitle = title || defaultTitleMap[type]
  const displayDescription = description || defaultDescriptionMap[type]

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-16 px-4 text-center",
        className
      )}
    >
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <Icon className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="mt-4 text-lg font-semibold">{displayTitle}</h3>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        {displayDescription}
      </p>
      {action && (
        <div className="mt-6">
          <Button
            onClick={action.onClick}
            variant={action.variant || 'default'}
          >
            {action.label}
          </Button>
        </div>
      )}
    </div>
  )
}
