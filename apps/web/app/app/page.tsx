'use client'

import { PageHeader } from '@jibli/ui'
import { StatCard } from '@jibli/ui'
import { Button } from '@jibli/ui'
import { Card, CardContent, CardHeader, CardTitle } from '@jibli/ui'
import { Section } from '@jibli/ui'
import { Plus, Clock, CheckCircle, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import type { UserRole } from '@jibli/sdk'

// Mock stats - will be replaced with actual SDK calls in Milestone 1
const mockStats = {
  activeJobs: 3,
  completedJobs: 12,
  averageRating: 4.8,
  totalSpent: '2,450 MAD',
}

export default function CustomerHomePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Tableau de bord"
        description="Bienvenue sur JibLi-Service"
      />

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Demandes actives"
          value={mockStats.activeJobs}
          icon={Clock}
        />
        <StatCard
          title="Services terminés"
          value={mockStats.completedJobs}
          icon={CheckCircle}
        />
        <StatCard
          title="Note moyenne"
          value={mockStats.averageRating}
          change={{ value: '+0.2 ce mois', type: 'increase' }}
        />
        <StatCard
          title="Total dépensé"
          value={mockStats.totalSpent}
          icon={TrendingUp}
        />
      </div>

      {/* Quick Actions */}
      <Section title="Actions rapides">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Plus className="h-5 w-5 text-primary" />
                </div>
                Nouvelle demande
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Créez une nouvelle demande de service en quelques clics
              </p>
              <Button className="w-full" asChild>
                <Link href="/app/request">
                  Commencer
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-blue-600" />
                </div>
                Mes demandes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Suivez l'état de toutes vos demandes de service
              </p>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/app/jobs">
                  Voir tout
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                Historique
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Consultez vos demandes passées et vos factures
              </p>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/app/jobs?filter=completed">
                  Consulter
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </Section>

      {/* Recent Activity */}
      <Section title="Activité récente">
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="flex items-center gap-4 pb-4 border-b">
                <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">Lavage de voiture terminé</p>
                  <p className="text-sm text-muted-foreground">
                    Prestataire: Ahmed B. • Note: 5/5
                  </p>
                </div>
                <span className="text-sm text-muted-foreground">Il y a 2h</span>
              </div>

              <div className="flex items-center gap-4 pb-4 border-b">
                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">Plomberie - Offre acceptée</p>
                  <p className="text-sm text-muted-foreground">
                    Prestataire: Karim M. • 150 MAD
                  </p>
                </div>
                <span className="text-sm text-muted-foreground">Hier</span>
              </div>

              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-full bg-yellow-100 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-yellow-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">Nettoyage maison - En attente d'offres</p>
                  <p className="text-sm text-muted-foreground">
                    2 prestataires intéressés
                  </p>
                </div>
                <span className="text-sm text-muted-foreground">2 jours</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </Section>
    </div>
  )
}
