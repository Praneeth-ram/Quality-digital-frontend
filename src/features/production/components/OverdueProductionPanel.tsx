import {
  AlertTriangle,
  ArrowUpRight,
} from 'lucide-react'

import { Button } from '@/components/ui/button'

import { formatDate } from '@/lib/formatters'

import type { Job } from '@/types/jobtypes'

interface OverdueProductionPanelProps {
  jobs: readonly Job[]
  onViewJob: (jobId: string) => void
}

export default function OverdueProductionPanel({
  jobs,
  onViewJob,
}: OverdueProductionPanelProps) {
  if (jobs.length === 0) {
    return null
  }

  return (
    <section className="overflow-hidden rounded-xl border border-[#f5c2c2] bg-card">
      <header className="flex items-center gap-3 border-b border-[#f5c2c2] bg-[#feecec]/50 p-4">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#feecec]">
          <AlertTriangle className="size-5 text-[#b91c1c]" />
        </div>

        <div className="flex-1">
          <h2 className="text-sm font-semibold text-[#b91c1c]">
            Production requires attention
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            {jobs.length} active jobs have exceeded their delivery deadline.
          </p>
        </div>
      </header>

      <div className="max-h-64 divide-y overflow-y-auto">
        {jobs.map((job) => (
          <div
            key={job.id}
            className="flex items-center gap-3 p-4"
          >
            <div className="min-w-0 flex-1">
              <p className="font-mono text-xs font-semibold text-[#b91c1c]">
                {job.jobNumber}
              </p>

              <p className="mt-1 truncate text-xs font-medium">
                {job.title}
              </p>
            </div>

            <span className="text-xs whitespace-nowrap text-[#b91c1c]">
              {formatDate(job.dueDate)}
            </span>

            <Button
              variant="ghost"
              size="icon"
              aria-label={`Manage ${job.jobNumber}`}
              onClick={() => onViewJob(job.id)}
              className="size-8"
            >
              <ArrowUpRight className="size-4" />
            </Button>
          </div>
        ))}
      </div>
    </section>
  )
}