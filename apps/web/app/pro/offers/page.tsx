'use client'

import { useState, useEffect } from 'react'
import { Button } from '@jibli/ui'
import { PageHeader } from '@jibli/ui'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@jibli/ui'
import { EmptyState } from '@jibli/ui'
import { SkeletonList } from '@jibli/ui'
import { Section } from '@jibli/ui'
import { Clock, MapPin, DollarSign, Timer, Check, X } from 'lucide-react'
import Link from 'next/link'

// Mock offer data - will be replaced with actual SDK calls in Milestone 1
interface MockOffer {
  id: string
  serviceName: string
  customerName: string
  address: string
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED'
  priceQuote?: number
  estimatedDuration?: number
  expiresAt: string
  createdAt: string
}

const MOCK_OFFERS: MockOffer[] = [
  {
    id: '1',
    serviceName: 'Lavage de voiture',
    customerName: 'Fatima M.',
    address: '123 Avenue Hassan II, Casablanca',
    status: 'PENDING',
    priceQuote: 80,
    estimatedDuration: 60,
    expiresAt: '2024-01-20T17:00:00Z',
    createdAt: '2024-01-20T14:00:00Z',
  },
  {
    id: '2',
    serviceName: 'Réparation plomberie',
    customerName: 'Karim L.',
    address: '45 Rue Mohammed V, Rabat',
    status: 'PENDING',
    priceQuote: 150,
    estimatedDuration: 90,
    expiresAt: '2024-01-20T18:00:00Z',
    createdAt: '2024-01-20T15:30:00Z',
  },
]

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  ACCEPTED: 'bg-green-100 text-green-800 border-green-200',
  DECLINED: 'bg-red-100 text-red-800 border-red-200',
  EXPIRED: 'bg-gray-100 text-gray-800 border-gray-200',
}

const statusLabels: Record<string, string> = {
  PENDING: 'En attente',
  ACCEPTED: 'Acceptée',
  DECLINED: 'Refusée',
  EXPIRED: 'Expirée',
}

function getTimeRemaining(expiresAt: string): string {
  const now = new Date()
  const expires = new Date(expiresAt)
  const diff = expires.getTime() - now.getTime()

  if (diff <= 0) return 'Expirée'

  const minutes = Math.floor(diff / (1000 * 60))
  const hours = Math.floor(minutes / 60)

  if (hours > 0) {
    return `${hours}h ${minutes % 60}min`
  }
  return `${minutes} min`
}

export default function ProviderOffersPage() {
  const [offers, setOffers] = useState<MockOffer[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate API call
    const timer = setTimeout(() => {
      setOffers(MOCK_OFFERS)
      setIsLoading(false)
    }, 1500)

    return () => clearTimeout(timer)
  }, [])

  const pendingOffers = offers.filter((o) => o.status === 'PENDING')

  return (
    <div className="space-y-8">
      <PageHeader
        title="Offres reçues"
        description={`Vous avez ${pendingOffers.length} offre(s) en attente`}
      />

      <Section
        title="Offres à traiter"
        description={`Répondez rapidement aux offres avant qu'elles n'expirent`}
      />

      <div className="mt-4">
        {isLoading ? (
          <SkeletonList count={3} type="list" />
        ) : pendingOffers.length === 0 ? (
          <EmptyState
            type="offers"
            action={{
              label: 'Actualiser les offres',
              onClick: () => window.location.reload(),
              variant: 'outline',
            }}
          />
        ) : (
          <div className="space-y-4">
            {pendingOffers.map((offer) => (
              <Card key={offer.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{offer.serviceName}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        Client: {offer.customerName}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium border ${statusColors[offer.status]}`}
                    >
                      {statusLabels[offer.status]}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">{offer.address}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
                    <div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                        <DollarSign className="h-4 w-4" />
                        Prix estimé
                      </div>
                      <p className="text-lg font-semibold">
                        {offer.priceQuote} MAD
                      </p>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                        <Timer className="h-4 w-4" />
                        Durée estimée
                      </div>
                      <p className="text-lg font-semibold">
                        {offer.estimatedDuration} min
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-orange-600 bg-orange-50 p-3 rounded-lg">
                    <Clock className="h-4 w-4" />
                    <span className="font-medium">
                      Expire dans {getTimeRemaining(offer.expiresAt)}
                    </span>
                  </div>
                </CardContent>
                <CardFooter className="gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => console.log('Decline', offer.id)}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Refuser
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={() => console.log('Accept', offer.id)}
                  >
                    <Check className="h-4 w-4 mr-2" />
                    Accepter
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
