import * as React from "react"
import { cn } from "@/lib/utils"

export interface SkeletonListProps {
  count?: number
  className?: string
  type?: 'card' | 'list' | 'table'
}

export function SkeletonList({
  count = 5,
  className,
  type = 'card'
}: SkeletonListProps) {
  const skeletons = Array.from({ length: count })

  if (type === 'table') {
    return (
      <div className={cn("space-y-4", className)}>
        {skeletons.map((_, i) => (
          <div
            key={i}
            className="flex items-center space-x-4 p-4 border rounded-lg"
          >
            <div className="h-12 w-12 rounded-full bg-muted animate-pulse" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 bg-muted animate-pulse rounded" />
              <div className="h-3 w-1/2 bg-muted animate-pulse rounded" />
            </div>
            <div className="h-8 w-24 bg-muted animate-pulse rounded" />
          </div>
        ))}
      </div>
    )
  }

  if (type === 'list') {
    return (
      <div className={cn("space-y-4", className)}>
        {skeletons.map((_, i) => (
          <div
            key={i}
            className="flex items-center space-x-4 p-4 border rounded-lg"
          >
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 bg-muted animate-pulse rounded" />
              <div className="h-3 w-1/2 bg-muted animate-pulse rounded" />
            </div>
            <div className="flex space-x-2">
              <div className="h-8 w-20 bg-muted animate-pulse rounded" />
              <div className="h-8 w-20 bg-muted animate-pulse rounded" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  // Card skeleton (default)
  return (
    <div className={cn("grid gap-4 md:grid-cols-2 lg:grid-cols-3", className)}>
      {skeletons.map((_, i) => (
        <div
          key={i}
          className="border rounded-lg p-6 space-y-4"
        >
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="h-5 w-32 bg-muted animate-pulse rounded" />
              <div className="h-4 w-24 bg-muted animate-pulse rounded" />
            </div>
            <div className="h-10 w-10 bg-muted animate-pulse rounded" />
          </div>
          <div className="space-y-2">
            <div className="h-3 w-full bg-muted animate-pulse rounded" />
            <div className="h-3 w-5/6 bg-muted animate-pulse rounded" />
            <div className="h-3 w-4/6 bg-muted animate-pulse rounded" />
          </div>
          <div className="flex items-center justify-between pt-4">
            <div className="h-3 w-20 bg-muted animate-pulse rounded" />
            <div className="h-8 w-24 bg-muted animate-pulse rounded" />
          </div>
        </div>
      ))}
    </div>
  )
}
