import { Check, Circle } from 'lucide-react'

import { cn } from '@/lib/utils'

import { JOB_STATUS_LABELS } from '@/config/business'

import {
  JOB_STATUSES,
  type Job,
} from '@/types/jobtypes'

interface JobWorkflowProps {
  job: Job
}

export default function JobWorkflow({
  job,
}: JobWorkflowProps) {
  const currentIndex = JOB_STATUSES.indexOf(job.status)

  return (
    <section className="rounded-xl border bg-card p-4">
      <h3 className="mb-3 text-sm font-semibold">
        Production workflow
      </h3>

      <div className="space-y-0">
        {JOB_STATUSES.map((status, index) => {
          const isCurrent = status === job.status

          const wasReached = job.statusHistory.some(
            (history) => history.newStatus === status,
          )

          const isSkipped =
            index < currentIndex &&
            !wasReached &&
            status === 'finishing'

          const isCompleted =
            index < currentIndex && !isSkipped

          return (
            <div
              key={status}
              className="relative flex min-h-12 items-start gap-3"
            >
              {index < JOB_STATUSES.length - 1 && (
                <div
                  className={cn(
                    'absolute top-7 bottom-0 left-[13px] w-px bg-border',
                    index < currentIndex && 'bg-[#267d68]',
                  )}
                />
              )}

              <div
                className={cn(
                  'relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border bg-card',
                  isCompleted &&
                    'border-[#267d68] bg-[#267d68] text-white',
                  isCurrent &&
                    'border-primary bg-accent text-[#b74a20] ring-4 ring-primary/10',
                  isSkipped && 'border-dashed',
                )}
              >
                {isCompleted ? (
                  <Check className="size-3.5" />
                ) : (
                  <Circle
                    className={cn(
                      'size-2.5',
                      isCurrent
                        ? 'fill-current'
                        : 'text-muted-foreground',
                    )}
                  />
                )}
              </div>

              <div className="pt-1">
                <p
                  className={cn(
                    'text-xs font-medium',
                    isCurrent && 'font-semibold text-[#b74a20]',
                    !isCompleted &&
                      !isCurrent &&
                      'text-muted-foreground',
                  )}
                >
                  {JOB_STATUS_LABELS[status]}
                </p>

                {isCurrent && (
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Current stage
                  </p>
                )}

                {isSkipped && (
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Not required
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
