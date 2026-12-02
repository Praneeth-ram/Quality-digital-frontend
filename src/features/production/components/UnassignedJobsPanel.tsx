import {
  ClipboardList,
  Printer,
  CalendarDays,
  Flag,
  ArrowRight,
  CircleCheck,
} from 'lucide-react'

import { Button } from '@/components/ui/button'

import EmptyState from '@/components/shared/EmptyState'

import { catalogueService } from '@/services/mock/catalogueservice'

import { formatDate } from '@/lib/formatters'

import {
  isPastBusinessDate,
} from '@/lib/businessDates'

import type { Job } from '@/types/jobtypes'

interface UnassignedJobsPanelProps {
  jobs: readonly Job[]
  totalJobs: number
  now: Date
  onViewJob: (jobId: string) => void
  onReset: () => void
}

export default function UnassignedJobsPanel({
  jobs,
  totalJobs,
  now,
  onViewJob,
  onReset,
}: UnassignedJobsPanelProps) {
  if (jobs.length === 0) {
    return (
      <section className="rounded-xl border bg-card">
        <EmptyState
          icon={totalJobs === 0 ? CircleCheck : ClipboardList}
          title={
            totalJobs === 0
              ? 'All jobs are assigned'
              : 'No matching unassigned jobs'
          }
          description={
            totalJobs === 0
              ? 'New production orders awaiting assignment will appear here.'
              : 'Change your search or priority filter.'
          }
          action={
            totalJobs > 0 ? (
              <Button
                variant="outline"
                onClick={onReset}
              >
                Clear filters
              </Button>
            ) : undefined
          }
        />
      </section>
    )
  }

  return (
    <section className="space-y-4">
      <div className="flex items-start gap-3 rounded-xl border border-[#efd6a2] bg-[#fff3db]/50 p-4">
        <ClipboardList className="mt-0.5 size-5 shrink-0 text-[#b45309]" />

        <div>
          <h2 className="text-sm font-semibold">
            Awaiting production assignment
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Allocate an available machine and operator to move
            these orders into the production queue.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {jobs.map((job) => {
          const customer =
            catalogueService.getCustomerById(
              job.customerId,
            )

          const product =
            catalogueService.getProductById(
              job.productId,
            )

          const overdue = isPastBusinessDate(
            job.dueDate,
            now,
          )

          return (
            <article
              key={job.id}
              className="flex flex-col rounded-xl border bg-card p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[#b74a20]">
                  {job.jobNumber}
                </span>

                {job.priority === 'urgent' && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#feecec] px-2 py-1 text-xs font-medium text-[#b91c1c]">
                    <Flag className="size-3" />
                    Urgent
                  </span>
                )}
              </div>

              <h3 className="mt-4 text-base font-semibold">
                {job.title}
              </h3>

              <p className="mt-1 text-xs text-muted-foreground">
                {customer?.name ?? 'Unknown customer'}
              </p>

              <div className="mt-4 flex-1 space-y-3 rounded-lg bg-muted/40 p-3">
                <div className="flex justify-between gap-3 text-xs">
                  <span className="text-muted-foreground">
                    Product
                  </span>

                  <span className="text-right font-medium">
                    {product?.name ?? 'Unknown product'}
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-xs">
                  <span className="text-muted-foreground">
                    Quantity
                  </span>

                  <span className="font-medium">
                    {job.quantity}
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-xs">
                  <span className="text-muted-foreground">
                    Dimensions
                  </span>

                  <span className="text-right font-medium">
                    {job.dimensions
                      ? `${job.dimensions.width} × ${job.dimensions.height} ${job.dimensions.unit}`
                      : 'Not specified'}
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-xs">
                  <span className="text-muted-foreground">
                    Finishing
                  </span>

                  <span className="text-right font-medium">
                    {job.finishingOptions.length} operations
                  </span>
                </div>
              </div>

              <div
                className={`mt-4 flex items-center gap-2 text-xs ${
                  overdue
                    ? 'text-[#b91c1c]'
                    : 'text-muted-foreground'
                }`}
              >
                <CalendarDays className="size-4" />

                Due {formatDate(job.dueDate)}

                {overdue && ' · Overdue'}
              </div>

              <Button
                className="mt-4 w-full"
                onClick={() => onViewJob(job.id)}
              >
                <Printer className="size-4" />

                Assign machine

                <ArrowRight className="ml-auto size-4" />
              </Button>
            </article>
          )
        })}
      </div>
    </section>
  )
}