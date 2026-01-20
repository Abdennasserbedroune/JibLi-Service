'use client'

import { useState, useEffect } from 'react'
import { Button } from '@jibli/ui'
import { PageHeader } from '@jibli/ui'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@jibli/ui'
import { EmptyState } from '@jibli/ui'
import { SkeletonList } from '@jibli/ui'
import { Section } from '@jibli/ui'
import { Plus, Calendar, MapPin, Clock } from 'lucide-react'
import Link from 'next/link'

// Mock job data - will be replaced with actual SDK calls in Milestone 1
interface MockJob {
  id: string
  serviceName: string
  status: 'REQUESTED' | 'OFFERED' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'
  address: string
  scheduledAt?: string
  createdAt: string
}

const MOCK_JOBS: MockJob[] = [
  {
    id: '1',
    serviceName: 'Lavage de voiture',
    status: 'OFFERED',
    address: '123 Avenue Hassan II, Casablanca',
    scheduledAt: '2024-01-21T10:00:00Z',
    createdAt: '2024-01-20T14:30:00Z',
  },
  {
    id: '2',
    serviceName: 'Plomberie',
    status: 'COMPLETED',
    address: '45 Rue Mohammed V, Rabat',
    createdAt: '2024-01-18T09:15:00Z',
  },
  {
    id: '3',
    serviceName: 'Nettoyage maison',
    status: 'REQUESTED',
    address: '78 Boulevard Zerktouni, Casablanca',
    scheduledAt: '2024-01-22T14:00:00Z',
    createdAt: '2024-01-20T16:45:00Z',
  },
]

const statusColors: Record<string, string> = {
  REQUESTED: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  OFFERED: 'bg-blue-100 text-blue-800 border-blue-200',
  ACCEPTED: 'bg-purple-100 text-purple-800 border-purple-200',
  IN_PROGRESS: 'bg-orange-100 text-orange-800 border-orange-200',
  COMPLETED: 'bg-green-100 text-green-800 border-green-200',
  CANCELLED: 'bg-red-100 text-red-800 border-red-200',
}

const statusLabels: Record<string, string> = {
  REQUESTED: 'Demande en cours',
  OFFERED: 'Offres reçues',
  ACCEPTED: 'Acceptée',
  IN_PROGRESS: 'En cours',
  COMPLETED: 'Terminée',
  CANCELLED: 'Annulée',
}

export default function CustomerJobsPage() {
  const [jobs, setJobs] = useState<MockJob[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')

  useEffect(() => {
    // Simulate API call
    const timer = setTimeout(() => {
      setJobs(MOCK_JOBS)
      setIsLoading(false)
    }, 1500)

    return () => clearTimeout(timer)
  }, [])

  const filteredJobs = jobs.filter((job) => {
    if (filter === 'all') return true
    if (filter === 'active') {
      return !['COMPLETED', 'CANCELLED'].includes(job.status)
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
                    <div>
                      <CardTitle className="text-lg">{job.serviceName}</CardTitle>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          <span className="truncate max-w-[200px]">{job.address}</span>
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
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium border ${statusColors[job.status]}`}
                    >
                      {statusLabels[job.status]}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>
                      Demandé le{' '}
                      {new Date(job.createdAt).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                      })}
                    </span>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" className="flex-1" asChild>
                    <Link href={`/app/jobs/${job.id}`}>Voir les détails</Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
