import {
  ArrowUpRight,
  CalendarDays,
  Flag,
  Ruler,
  UserRound,
} from 'lucide-react'

import { Button } from '@/components/ui/button'

import StatusBadge from '@/components/shared/StatusBadge'

import { catalogueService } from '@/services/mock/catalogueservice'

import { formatDate } from '@/lib/formatters'

import {
  isPastBusinessDate,
  isToday,
} from '@/lib/businessDates'

import type { Job } from '@/types/jobtypes'

interface ProductionJobCardProps {
  job: Job
  now: Date
  onView: (jobId: string) => void
  compact?: boolean
}

export default function ProductionJobCard({
  job,
  now,
  onView,
  compact = false,
}: ProductionJobCardProps) {
  const customer =
    catalogueService.getCustomerById(job.customerId)

  const product =
    catalogueService.getProductById(job.productId)

  const operator = job.operatorId
    ? catalogueService.getUserById(job.operatorId)
    : null

  const overdue =
    job.status !== 'delivered' &&
    isPastBusinessDate(job.dueDate, now)

  const dueToday =
    job.status !== 'delivered' &&
    isToday(job.dueDate, now)

  return (
    <article className="rounded-lg border bg-card p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onView(job.id)}
          className="font-mono text-xs font-semibold text-[#b74a20] hover:underline"
        >
          {job.jobNumber}
        </button>

        <StatusBadge status={job.status} />
      </div>

      <button
        type="button"
        onClick={() => onView(job.id)}
        className="mt-3 text-left text-sm font-semibold hover:text-[#b74a20]"
      >
        {job.title}
      </button>

      <p className="mt-1 text-xs text-muted-foreground">
        {customer?.name ?? 'Unknown customer'}
      </p>

      {!compact && (
        <div className="mt-3 space-y-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Ruler className="size-3.5 shrink-0" />

            <span>
              {product?.name ?? 'Print product'}

              {job.dimensions &&
                ` · ${job.dimensions.width} × ${job.dimensions.height} ${job.dimensions.unit}`}

              {' · Qty '}

              {job.quantity}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <UserRound className="size-3.5 shrink-0" />

            {operator?.name ?? 'Operator not assigned'}
          </div>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-medium ${
            overdue
              ? 'text-[#b91c1c]'
              : dueToday
                ? 'text-[#b45309]'
                : 'text-muted-foreground'
          }`}
        >
          <CalendarDays className="size-3" />

          {formatDate(job.dueDate)}

          {overdue
            ? ' · Overdue'
            : dueToday
              ? ' · Today'
              : ''}
        </span>

        {job.priority === 'urgent' && (
          <span className="inline-flex items-center gap-1 rounded-md bg-[#feecec] px-2 py-1 text-[10px] font-medium text-[#b91c1c]">
            <Flag className="size-3" />
            Urgent
          </span>
        )}
      </div>

      {!compact && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => onView(job.id)}
          className="mt-4 w-full"
        >
          Open job passport
          <ArrowUpRight className="size-3.5" />
        </Button>
      )}
    </article>
  )
}