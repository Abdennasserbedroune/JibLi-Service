'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button, PageHeader, Card, CardContent, CardFooter, CardHeader, CardTitle, EmptyState, SkeletonList } from '@jibli/ui'
import { Badge } from '@/components/ui/badge'
import { Clock, MapPin, AlertCircle, CheckCircle2, XCircle } from 'lucide-react'
import { offers as offersApi, type Offer } from '@jibli/sdk'
import { formatCountdown } from '@/lib/utils'
import '@/lib/sdk' // Initialize SDK

const statusColors: Record<string, 'default' | 'secondary' | 'success' | 'warning'> = {
  PENDING: 'warning',
  ACCEPTED: 'success',
  DECLINED: 'secondary',
  EXPIRED: 'secondary',
}

const statusLabels: Record<string, string> = {
  PENDING: 'En attente',
  ACCEPTED: 'Acceptée',
  DECLINED: 'Refusée',
  EXPIRED: 'Expirée',
}

interface OfferWithCountdown extends Offer {
  remainingTime?: string
}

export default function ProviderOffersPage() {
  const [offers, setOffers] = useState<OfferWithCountdown[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [acceptingOfferId, setAcceptingOfferId] = useState<string | null>(null)

  const loadOffers = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)
      const data = await offersApi.listMine({ status: 'PENDING' })
      setOffers(data.map(offer => ({
        ...offer,
        remainingTime: offer.expiresAt ? formatCountdown(offer.expiresAt) : undefined
      })))
    } catch (err) {
      console.error('Failed to load offers:', err)
      setError(err instanceof Error ? err.message : 'Failed to load offers')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadOffers()
  }, [loadOffers])

  // Update countdown timers every second
  useEffect(() => {
    const interval = setInterval(() => {
      setOffers(prevOffers =>
        prevOffers.map(offer => ({
          ...offer,
          remainingTime: offer.expiresAt ? formatCountdown(offer.expiresAt) : undefined
        }))
      )
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  const handleAcceptOffer = async (offerId: string) => {
    try {
      setAcceptingOfferId(offerId)
      await offersApi.accept(offerId)
      // Reload offers after accepting
      await loadOffers()
    } catch (err) {
      console.error('Failed to accept offer:', err)
      alert(err instanceof Error ? err.message : 'Failed to accept offer')
    } finally {
      setAcceptingOfferId(null)
    }
  }

  const handleDeclineOffer = async (offerId: string) => {
    try {
      await offersApi.decline(offerId)
      // Remove from list
      setOffers(prevOffers => prevOffers.filter(o => o.id !== offerId))
    } catch (err) {
      console.error('Failed to decline offer:', err)
      alert(err instanceof Error ? err.message : 'Failed to decline offer')
    }
  }

  const pendingOffers = offers.filter(o => o.status === 'PENDING' && o.remainingTime !== 'Expired')
  const expiredOffers = offers.filter(o => o.remainingTime === 'Expired')

  return (
    <>
      <PageHeader
        title="Mes offres"
        description="Gérez vos offres de service en attente"
      />

      <div className="mt-6">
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
                  onClick={() => loadOffers()}
                >
                  Réessayer
                </Button>
              </div>
            </div>
          </div>
        ) : pendingOffers.length === 0 ? (
          <EmptyState
            type="offers"
            action={undefined}
          />
        ) : (
          <div className="space-y-4">
            {pendingOffers.map((offer) => {
              const job = (offer as any).jobs // joined data from RLS query
              const isExpiringSoon = offer.remainingTime && !offer.remainingTime.includes('m') && offer.remainingTime !== 'Expired'

              return (
                <Card
                  key={offer.id}
                  className={`hover:shadow-md transition-shadow ${isExpiringSoon ? 'border-orange-300 bg-orange-50/50' : ''}`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-lg">
                            {job ? `Service #${job.id.slice(0, 8)}` : 'Nouvelle demande'}
                          </CardTitle>
                          <Badge variant={statusColors[offer.status]}>
                            {statusLabels[offer.status]}
                          </Badge>
                        </div>
                        {job && (
                          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              <span className="truncate max-w-[200px]">
                                Adresse: {job.addressId?.slice(0, 8)}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center gap-1 text-sm">
                        <Clock className={`h-4 w-4 ${isExpiringSoon ? 'text-orange-600' : 'text-muted-foreground'}`} />
                        <span className={isExpiringSoon ? 'text-orange-600 font-semibold' : 'text-muted-foreground'}>
                          Expire dans: {offer.remainingTime || 'Calculer...'}
                        </span>
                      </div>
                      {job?.notes && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          <span className="font-medium">Notes:</span> {job.notes}
                        </p>
                      )}
                    </div>
                  </CardContent>
                  <CardFooter className="gap-2">
                    <Button
                      variant="default"
                      className="flex-1"
                      onClick={() => handleAcceptOffer(offer.id)}
                      disabled={acceptingOfferId === offer.id}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      {acceptingOfferId === offer.id ? 'Acceptation...' : 'Accepter'}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleDeclineOffer(offer.id)}
                      disabled={acceptingOfferId === offer.id}
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Refuser
                    </Button>
                  </CardFooter>
                </Card>
              )
            })}
          </div>
        )}

        {/* Expired offers */}
        {expiredOffers.length > 0 && (
          <div className="mt-8">
            <h2 className="text-lg font-semibold mb-4 text-muted-foreground">Offres expirées</h2>
            <div className="space-y-3 opacity-60">
              {expiredOffers.map((offer) => (
                <Card key={offer.id} className="border-dashed">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">Service #{offer.jobId.slice(0, 8)}</CardTitle>
                      <Badge variant="secondary">Expirée</Badge>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
