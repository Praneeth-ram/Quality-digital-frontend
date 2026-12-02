import {
  Factory,
  Plus,
  Clock3,
} from 'lucide-react'

import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'

interface ProductionHeaderProps {
  now: Date
  canCreate: boolean
}

export default function ProductionHeader({
  now,
  canCreate,
}: ProductionHeaderProps) {
  const currentTime = new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }).format(now)

  return (
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Factory className="size-4 text-primary" />

          <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Production operations
          </span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight">
          Production floor
        </h1>

        <p className="text-sm text-muted-foreground">
          Monitor machines, manage queues and coordinate production.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2.5">
          <Clock3 className="size-4 text-muted-foreground" />

          <span className="text-xs font-medium tabular-nums">
            {currentTime} IST
          </span>
        </div>

        {canCreate && (
          <Button asChild>
            <Link to="/jobs/create">
              <Plus className="size-4" />
              Create job
            </Link>
          </Button>
        )}
      </div>
    </header>
  )
}