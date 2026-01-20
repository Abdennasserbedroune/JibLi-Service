'use client'

import { useState, useEffect } from 'react'
import { Button, PageHeader, Card, CardContent, CardFooter, CardHeader, CardTitle, EmptyState, SkeletonList, Section } from '@jibli/ui'
import { Badge } from '@/components/ui/badge'
import { Plus, Calendar, MapPin, Clock, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { jobs as jobsApi, type Job } from '@jibli/sdk'
import '@/lib/sdk' // Initialize SDK

const statusColors: Record<string, 'default' | 'secondary' | 'success' | 'warning' | 'info'> = {
  REQUESTED: 'warning',
  OFFERED: 'info',
  ACCEPTED: 'secondary',
  EN_ROUTE: 'info',
  IN_PROGRESS: 'warning',
  COMPLETED: 'success',
  CANCELLED: 'secondary',
  EXPIRED: 'secondary',
  DISPUTED: 'destructive' as any,
}

const statusLabels: Record<string, string> = {
  REQUESTED: 'En attente',
  OFFERED: 'Offres reçues',
  ACCEPTED: 'Acceptée',
  EN_ROUTE: 'En route',
  IN_PROGRESS: 'En cours',
  COMPLETED: 'Terminée',
  CANCELLED: 'Annulée',
  EXPIRED: 'Expirée',
  DISPUTED: 'Litige',
}

export default function CustomerJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<string>('all')

  useEffect(() => {
    async function loadJobs() {
      try {
        setIsLoading(true)
        setError(null)
        const data = await jobsApi.listMine()
        setJobs(data)
      } catch (err) {
        console.error('Failed to load jobs:', err)
        setError(err instanceof Error ? err.message : 'Failed to load jobs')
      } finally {
        setIsLoading(false)
      }
    }

    loadJobs()
  }, [])

  const filteredJobs = jobs.filter((job) => {
    if (filter === 'all') return true
    if (filter === 'active') {
      return !['COMPLETED', 'CANCELLED', 'EXPIRED'].includes(job.status)
    }
    if (filter === 'completed') {
      return job.status === 'COMPLETED'
    }
    return true
  })

  return (
    <>
      <PageHeader
        title="Mes demandes"
        description="Suivez l'état de toutes vos demandes de service"
        actions={
          <Button asChild>
            <Link href="/app/request">
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle demande
            </Link>
          </Button>
        }
      />

      <Section
        title="Filtrer"
        actions={
          <div className="flex gap-2">
            <Button
              variant={filter === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('all')}
            >
              Toutes
            </Button>
            <Button
              variant={filter === 'active' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('active')}
            >
              Actives
            </Button>
            <Button
              variant={filter === 'completed' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('completed')}
            >
              Terminées
            </Button>
          </div>
        }
      />

      <div className="mt-4">
        {isLoading ? (
          <SkeletonList count={3} />
        ) : error ? (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-destructive mt-0.5" />
              <div>
                <h3 className="font-semibold text-destructive">Erreur de chargement</h3>
                <p className="text-sm text-muted-foreground mt-1">{error}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => window.location.reload()}
                >
                  Réessayer
                </Button>
              </div>
            </div>
          </div>
        ) : filteredJobs.length === 0 ? (
          <EmptyState
            type="jobs"
            action={{
              label: 'Créer ma première demande',
              onClick: () => (window.location.href = '/app/request'),
            }}
          />
        ) : (
          <div className="space-y-4">
            {filteredJobs.map((job) => (
              <Card key={job.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg">Service #{job.id.slice(0, 8)}</CardTitle>
                        <Badge variant={statusColors[job.status]}>
                          {statusLabels[job.status]}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          <span className="truncate max-w-[200px]">Adresse ID: {job.addressId.slice(0, 8)}</span>
                        </div>
                        {job.scheduledAt && (
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>
                              {new Date(job.scheduledAt).toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'long',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>
                      Créée le{' '}
                      {new Date(job.createdAt).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  {job.notes && (
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{job.notes}</p>
                  )}
                </CardContent>
                <CardFooter className="gap-2">
                  <Button variant="outline" className="flex-1" asChild>
                    <Link href={`/app/jobs/${job.id}`}>Voir les détails</Link>
                  </Button>
                  {job.status === 'REQUESTED' && (
                    <Button variant="destructive" size="sm">
                      Annuler
                    </Button>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
