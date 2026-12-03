import { History } from 'lucide-react'

import { JOB_STATUS_LABELS } from '@/config/business'

import { catalogueService } from '@/services/mock/catalogueservice'

import type { JobStatusHistory } from '@/types/jobtypes'

interface JobActivityTimelineProps {
  history: readonly JobStatusHistory[]
}

function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }).format(new Date(value))
}

export default function JobActivityTimeline({
  history,
}: JobActivityTimelineProps) {
  const sortedHistory = [...history].sort(
    (first, second) =>
      new Date(second.changedAt).getTime() -
      new Date(first.changedAt).getTime(),
  )

  return (
    <section className="rounded-xl border bg-card p-4">
      <div className="mb-3 flex items-center gap-2">
        <History className="size-4 text-muted-foreground" />

        <h3 className="text-sm font-semibold">
          Activity history
        </h3>
      </div>

      {sortedHistory.length === 0 && (
        <p className="text-xs text-muted-foreground">
          No activity recorded.
        </p>
      )}

      <div className="space-y-0">
        {sortedHistory.map((entry, index) => {
          const actor = catalogueService.getUserById(
            entry.changedBy,
          )

          return (
            <div
              key={entry.id}
              className="relative flex gap-3 pb-5 last:pb-0"
            >
              {index < sortedHistory.length - 1 && (
                <div className="absolute top-3 bottom-0 left-[5px] w-px bg-border" />
              )}

              <span className="relative z-10 mt-1.5 size-3 shrink-0 rounded-full border-2 border-card bg-primary ring-1 ring-border" />

              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold">
                  {entry.previousStatus === entry.newStatus
                    ? 'Machine assignment updated'
                    : JOB_STATUS_LABELS[entry.newStatus]}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {actor?.name ?? 'Unknown user'}
                </p>

                <p className="mt-1 text-[11px] text-muted-foreground">
                  {formatTimestamp(entry.changedAt)}
                </p>

                {entry.notes && (
                  <p className="mt-2 rounded-md bg-muted/60 p-2 text-xs leading-relaxed">
                    {entry.notes}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
