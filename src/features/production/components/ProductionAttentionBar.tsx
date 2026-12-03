import {
  AlertTriangle,
  Flag,
  ListOrdered,
  ClipboardList,
} from 'lucide-react'

import type {
  ProductionMetrics,
} from '../hooks/useProductionFloor'

interface ProductionAttentionBarProps {
  metrics: ProductionMetrics
  onViewQueue: () => void
  onViewUnassigned: () => void
  onViewUrgent: () => void
}

export default function ProductionAttentionBar({
  metrics,
  onViewQueue,
  onViewUnassigned,
  onViewUrgent,
}: ProductionAttentionBarProps) {
  return (
    <section aria-labelledby="needs-attention" className="space-y-2">
      <h2 id="needs-attention" className="text-sm font-semibold">Needs attention</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <button
        type="button"
        onClick={onViewQueue}
        className="flex min-h-[80px] items-center gap-3 rounded-xl border bg-card p-4 text-left hover:border-primary/50"
      >
        <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
          <ListOrdered className="size-5" />
        </div>

        <div>
          <p className="text-xl font-bold tabular-nums">
            {metrics.queuedJobs}
          </p>

          <p className="text-xs text-muted-foreground">
            Jobs in queue
          </p>
        </div>
      </button>

      <button
        type="button"
        onClick={onViewUnassigned}
        className="flex min-h-[80px] items-center gap-3 rounded-xl border bg-card p-4 text-left hover:border-primary/50"
      >
        <div className="flex size-10 items-center justify-center rounded-lg bg-[#fff3db] text-[#b45309]">
          <ClipboardList className="size-5" />
        </div>

        <div>
          <p className="text-xl font-bold tabular-nums">
            {metrics.unassignedJobs}
          </p>

          <p className="text-xs text-muted-foreground">
            Awaiting assignment
          </p>
        </div>
      </button>

      <button
        type="button"
        onClick={onViewUrgent}
        className="flex min-h-[80px] items-center gap-3 rounded-xl border bg-card p-4 text-left hover:border-primary/50"
      >
        <div className="flex size-10 items-center justify-center rounded-lg bg-[#feecec] text-[#b91c1c]">
          <Flag className="size-5" />
        </div>

        <div>
          <p className="text-xl font-bold tabular-nums">
            {metrics.urgentJobs}
          </p>

          <p className="text-xs text-muted-foreground">
            Urgent active jobs
          </p>
        </div>
      </button>

      <div className="flex min-h-[80px] items-center gap-3 rounded-xl border bg-card p-4">
        <div className="flex size-10 items-center justify-center rounded-lg bg-[#feecec] text-[#b91c1c]">
          <AlertTriangle className="size-5" />
        </div>

        <div>
          <p className="text-xl font-bold text-[#b91c1c] tabular-nums">
            {metrics.overdueJobs}
          </p>

          <p className="text-xs text-muted-foreground">
            Overdue production jobs
          </p>
        </div>
      </div>
      </div>
    </section>
  )
}
