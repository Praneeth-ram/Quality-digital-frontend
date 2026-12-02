import {
  ArrowUpRight,
  Printer,
  CalendarDays,
  SearchX,
  Flag,
} from 'lucide-react'

import { Button } from '@/components/ui/button'

import StatusBadge from '@/components/shared/StatusBadge'
import EmptyState from '@/components/shared/EmptyState'

import { catalogueService } from '@/services/mock/catalogueservice'

import {
  isPastBusinessDate,
  isToday,
} from '@/lib/businessDates'

import { formatDate } from '@/lib/formatters'

import type { Job } from '@/types/jobtypes'
import type { Machine } from '@/types/machinetypes'

interface JobsTableProps {
  jobs: readonly Job[]
  machines: readonly Machine[]
  now: Date

  onViewJob: (jobId: string) => void
  onReset: () => void
}

export default function JobsTable({
  jobs,
  machines,
  now,
  onViewJob,
  onReset,
}: JobsTableProps) {
  if (jobs.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title="No matching jobs"
        description="Try changing your search or clearing the selected filters."
        action={
          <Button variant="outline" onClick={onReset}>
            Clear filters
          </Button>
        }
      />
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1100px] text-left text-sm">
        <thead className="border-y bg-muted/50">
          <tr>
            {[
              'Job ID',
              'Job / Customer',
              'Product / Size',
              'Machine',
              'Status',
              'Due date',
              'Priority',
              'Action',
            ].map((heading) => (
              <th
                key={heading}
                scope="col"
                className="px-4 py-3 text-xs font-semibold whitespace-nowrap text-muted-foreground"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {jobs.map((job) => {
            const customer =
              catalogueService.getCustomerById(
                job.customerId,
              )

            const product =
              catalogueService.getProductById(
                job.productId,
              )

            const machine = machines.find(
              (item) => item.id === job.machineId,
            )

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
              <tr
                key={job.id}
                className="border-b transition-colors last:border-0 hover:bg-muted/30"
              >
                <td className="px-4 py-4 align-top">
                  <button
                    type="button"
                    onClick={() => onViewJob(job.id)}
                    className="font-mono text-xs font-semibold whitespace-nowrap text-[#b74a20] hover:underline"
                  >
                    {job.jobNumber}
                  </button>

                  <p className="mt-1 text-[11px] whitespace-nowrap text-muted-foreground">
                    {formatDate(job.createdAt)}
                  </p>
                </td>

                <td className="max-w-[260px] px-4 py-4">
                  <button
                    type="button"
                    onClick={() => onViewJob(job.id)}
                    className="text-left text-sm font-semibold hover:text-[#b74a20]"
                  >
                    {job.title}
                  </button>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {customer?.name ?? 'Unknown customer'}
                  </p>
                </td>

                <td className="px-4 py-4">
                  <p className="text-xs font-medium">
                    {product?.name ?? 'Unknown product'}
                  </p>

                  <p className="mt-1 text-xs whitespace-nowrap text-muted-foreground">
                    {job.dimensions
                      ? `${job.dimensions.width} × ${job.dimensions.height} ${job.dimensions.unit}`
                      : 'Standard size'}

                    {' · '}

                    Qty {job.quantity}
                  </p>
                </td>

                <td className="px-4 py-4">
                  {machine ? (
                    <div className="flex items-start gap-2">
                      <Printer className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />

                      <div>
                        <p className="text-xs font-medium whitespace-nowrap">
                          {machine.name}
                        </p>

                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {operator?.name ?? 'No operator'}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <span className="rounded-md bg-[#fff3db] px-2 py-1 text-xs whitespace-nowrap text-[#b45309]">
                      Unassigned
                    </span>
                  )}
                </td>

                <td className="px-4 py-4">
                  <StatusBadge status={job.status} />
                </td>

                <td className="px-4 py-4">
                  <div
                    className={`flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${
                      overdue
                        ? 'text-[#b91c1c]'
                        : 'text-foreground'
                    }`}
                  >
                    <CalendarDays className="size-3.5" />

                    {formatDate(job.dueDate)}
                  </div>

                  {overdue && (
                    <p className="mt-1 text-[11px] font-medium text-[#b91c1c]">
                      Overdue
                    </p>
                  )}

                  {dueToday && (
                    <p className="mt-1 text-[11px] font-medium text-[#b45309]">
                      Due today
                    </p>
                  )}
                </td>

                <td className="px-4 py-4">
                  {job.priority === 'urgent' ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#feecec] px-2 py-1 text-xs font-medium text-[#b91c1c]">
                      <Flag className="size-3" />
                      Urgent
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      Normal
                    </span>
                  )}
                </td>

                <td className="px-4 py-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`View ${job.jobNumber}`}
                    onClick={() => onViewJob(job.id)}
                  >
                    View

                    <ArrowUpRight className="size-3.5" />
                  </Button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}