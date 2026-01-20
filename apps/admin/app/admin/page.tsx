'use client'

import { useState, useEffect } from 'react'
import { PageHeader } from '@jibli/ui'
import { StatCard } from '@jibli/ui'
import { Section } from '@jibli/ui'
import { Card, CardContent, CardHeader, CardTitle } from '@jibli/ui'
import { EmptyState } from '@jibli/ui'
import { SkeletonList } from '@jibli/ui'
import { Button } from '@jibli/ui'
import { Users, Briefcase, TrendingUp, DollarSign, Activity, AlertCircle } from 'lucide-react'
import Link from 'next/link'

// Mock admin stats - will be replaced with actual SDK calls in Milestone 1
interface AdminStats {
  totalCustomers: number
  totalProviders: number
  activeJobs: number
  completedJobs: number
  totalRevenue: number
  pendingApprovals: number
}

interface RecentActivity {
  id: string
  type: 'job' | 'provider' | 'payment'
  title: string
  description: string
  timestamp: string
}

const MOCK_STATS: AdminStats = {
  totalCustomers: 1247,
  totalProviders: 324,
  activeJobs: 89,
  completedJobs: 2156,
  totalRevenue: 345678,
  pendingApprovals: 12,
}

const MOCK_RECENT_ACTIVITY: RecentActivity[] = [
  {
    id: '1',
    type: 'job',
    title: 'Nouvelle mission créée',
    description: 'Lavage de voiture par client@example.com',
    timestamp: 'Il y a 5 min',
  },
  {
    id: '2',
    type: 'provider',
    title: 'Nouveau prestataire en attente',
    description: 'Ahmed M. - Plomberie',
    timestamp: 'Il y a 15 min',
  },
  {
    id: '3',
    type: 'payment',
    title: 'Paiement reçu',
    description: 'Mission #1234 - 150 MAD',
    timestamp: 'Il y a 32 min',
  },
  {
    id: '4',
    type: 'job',
    title: 'Mission terminée',
    description: 'Nettoyage maison - 5 étoiles',
    timestamp: 'Il y a 1h',
  },
  {
    id: '5',
    type: 'provider',
    title: 'Prestataire approuvé',
    description: 'Karim L. - Électricien',
    timestamp: 'Il y a 2h',
  },
]

const activityIcons: Record<string, React.ReactNode> = {
  job: <Briefcase className="h-5 w-5 text-blue-600" />,
  provider: <Users className="h-5 w-5 text-purple-600" />,
  payment: <DollarSign className="h-5 w-5 text-green-600" />,
}

const activityIconBg: Record<string, string> = {
  job: 'bg-blue-100',
  provider: 'bg-purple-100',
  payment: 'bg-green-100',
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate API call
    const timer = setTimeout(() => {
      setStats(MOCK_STATS)
      setRecentActivity(MOCK_RECENT_ACTIVITY)
      setIsLoading(false)
    }, 1500)

    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="space-y-8">
      <PageHeader
        title="Vue d'ensemble"
        description="Surveillez l'activité de votre plateforme"
        actions={
          <div className="flex gap-2">
            <Button variant="outline">Aujourd'hui</Button>
            <Button>Cette semaine</Button>
          </div>
        }
      />

      {/* Stats Grid */}
      <Section>
        {isLoading ? (
          <SkeletonList count={1} className="grid md:grid-cols-2 lg:grid-cols-4" />
        ) : stats && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Clients"
              value={stats.totalCustomers.toLocaleString()}
              change={{ value: '+12% ce mois', type: 'increase' }}
              icon={Users}
            />
            <StatCard
              title="Prestataires"
              value={stats.totalProviders.toLocaleString()}
              change={{ value: '+8% ce mois', type: 'increase' }}
              icon={Briefcase}
            />
            <StatCard
              title="Missions actives"
              value={stats.activeJobs}
              change={{ value: '+5% hier', type: 'increase' }}
              icon={Activity}
            />
            <StatCard
              title="Revenus (MAD)"
              value={stats.totalRevenue.toLocaleString()}
              change={{ value: '+18% ce mois', type: 'increase' }}
              icon={DollarSign}
            />
          </div>
        )}
      </Section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <Section
            title="Activité récente"
            actions={
              <Button variant="ghost" size="sm">
                Voir tout
              </Button>
            }
          >
            {isLoading ? (
              <SkeletonList count={5} type="list" />
            ) : recentActivity.length === 0 ? (
              <EmptyState
                type="generic"
                description="Aucune activité récente"
              />
            ) : (
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center gap-4 p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <div className={`h-10 w-10 rounded-full ${activityIconBg[activity.type]} flex items-center justify-center`}>
                      {activityIcons[activity.type]}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{activity.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {activity.description}
                      </p>
                    </div>
                    <span className="text-sm text-muted-foreground whitespace-nowrap">
                      {activity.timestamp}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Section>
        </div>

        {/* Pending Actions */}
        <div>
          <Section
            title="Actions requises"
            description={stats?.pendingApprovals ? `${stats.pendingApprovals} éléments en attente` : undefined}
          >
            {isLoading ? (
              <SkeletonList count={3} type="list" />
            ) : stats?.pendingApprovals === 0 ? (
              <EmptyState
                type="generic"
                description="Aucune action requise"
              />
            ) : (
              <div className="space-y-3">
                <Card className="border-l-4 border-l-yellow-500">
                  <CardContent className="pt-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
                      <div className="flex-1">
                        <p className="font-medium text-sm">Prestataires à approuver</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          8 nouvelles demandes
                        </p>
                      </div>
                    </div>
                    <Button size="sm" className="w-full mt-3" asChild>
                      <Link href="/admin/providers">
                        Voir les demandes
                      </Link>
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-blue-500">
                  <CardContent className="pt-4">
                    <div className="flex items-start gap-3">
                      <Briefcase className="h-5 w-5 text-blue-600 mt-0.5" />
                      <div className="flex-1">
                        <p className="font-medium text-sm">Missions en litige</p>
                        <p class="text-xs text-muted-foreground mt-1">
                          3 nécessitent une attention
                        </p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline" className="w-full mt-3" asChild>
                      <Link href="/admin/jobs?filter=disputed">
                        Gérer les litiges
                      </Link>
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-green-500">
                  <CardContent className="pt-4">
                    <div className="flex items-start gap-3">
                      <TrendingUp className="h-5 w-5 text-green-600 mt-0.5" />
                      <div className="flex-1">
                        <p className="font-medium text-sm">Performance excellente</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Taux de satisfaction: 4.8/5
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </Section>
        </div>
      </div>
    </div>
  )
}
