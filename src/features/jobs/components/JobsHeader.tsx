import {
  ClipboardList,
  Plus,
} from 'lucide-react'

import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'

interface JobsHeaderProps {
  totalJobs: number
  canCreate: boolean
}

export default function JobsHeader({
  totalJobs,
  canCreate,
}: JobsHeaderProps) {
  return (
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <ClipboardList className="size-4 text-primary" />

          <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Production management
          </span>
        </div>

        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight">
            Job Management &amp; Tracking
          </h1>

          <span className="rounded-md border bg-card px-2.5 py-1 text-xs font-semibold tabular-nums">
            {totalJobs}
          </span>
        </div>

        <p className="text-sm text-muted-foreground">
          Manage print orders from entry to delivery.
        </p>
      </div>

      {canCreate && (
        <Button asChild>
          <Link to="/jobs/create">
            <Plus className="size-4" />
            Create job
          </Link>
        </Button>
      )}
    </header>
  )
}
