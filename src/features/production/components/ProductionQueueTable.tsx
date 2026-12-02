import {
  ArrowUpRight,
  ListOrdered,
  Flag,
  Printer,
} from 'lucide-react'

import { Button } from '@/components/ui/button'

import EmptyState from '@/components/shared/EmptyState'
import StatusBadge from '@/components/shared/StatusBadge'

import { catalogueService } from '@/services/mock/catalogueservice'

import { formatDate } from '@/lib/formatters'

import {
  isPastBusinessDate,
  isToday,
} from '@/lib/businessDates'

import type { Job } from '@/types/jobtypes'
import type { Machine } from '@/types/machinetypes'

interface ProductionQueueTableProps {
  jobs: readonly Job[]
  machines: readonly Machine[]
  now: Date
  onViewJob: (jobId: string) => void
  onReset: () => void
}

export default function ProductionQueueTable({
  jobs,
  machines,
  now,
  onViewJob,
  onReset,
}: ProductionQueueTableProps) {
  if (jobs.length === 0) {
    return (
      <section className="rounded-xl border bg-card">
        <EmptyState
          icon={ListOrdered}
          title="No matching queued jobs"
          description="Assigned and accepted jobs will appear in the production queue."
          action={
            <Button
              variant="outline"
              onClick={onReset}
            >
              Clear filters
            </Button>
          }
        />
      </section>
    )
  }

  return (
    <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
      <header className="flex items-center justify-between gap-3 border-b p-5">
        <div>
          <h2 className="text-sm font-semibold">
            Production waiting queue
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            Ordered by urgency and delivery deadline.
          </p>
        </div>

        <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium">
          {jobs.length} jobs
        </span>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px] text-left text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              {[
                'Order',
                'Job',
                'Customer',
                'Machine / Operator',
                'Status',
                'Priority',
                'Due date',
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
            {jobs.map((job, index) => {
              const customer =
                catalogueService.getCustomerById(
                  job.customerId,
                )

              const machine = machines.find(
                (item) => item.id === job.machineId,
              )

              const operator = job.operatorId
                ? catalogueService.getUserById(
                    job.operatorId,
                  )
                : null

              const overdue = isPastBusinessDate(
                job.dueDate,
                now,
              )

              const dueToday = isToday(
                job.dueDate,
                now,
              )

              return (
                <tr
                  key={job.id}
                  className="border-b last:border-0 hover:bg-muted/30"
                >
                  <td className="px-4 py-4">
                    <span className="rounded-md bg-muted px-2 py-1 font-mono text-xs">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <button
                      type="button"
                      onClick={() => onViewJob(job.id)}
                      className="font-mono text-xs font-semibold text-[#b74a20] hover:underline"
                    >
                      {job.jobNumber}
                    </button>

                    <p className="mt-1 max-w-[220px] text-xs font-medium">
                      {job.title}
                    </p>
                  </td>

                  <td className="px-4 py-4 text-xs">
                    {customer?.name ?? 'Unknown customer'}
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-start gap-2">
                      <Printer className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

                      <div>
                        <p className="text-xs font-medium">
                          {machine?.name ?? 'Unassigned'}
                        </p>

                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {operator?.name ?? 'No operator'}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4">
                    <StatusBadge status={job.status} />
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
                    <p
                      className={`text-xs font-medium whitespace-nowrap ${
                        overdue
                          ? 'text-[#b91c1c]'
                          : 'text-foreground'
                      }`}
                    >
                      {formatDate(job.dueDate)}
                    </p>

                    {overdue && (
                      <p className="mt-1 text-[11px] text-[#b91c1c]">
                        Overdue
                      </p>
                    )}

                    {dueToday && (
                      <p className="mt-1 text-[11px] text-[#b45309]">
                        Due today
                      </p>
                    )}
                  </td>

                  <td className="px-4 py-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onViewJob(job.id)}
                    >
                      Manage
                      <ArrowUpRight className="size-3.5" />
                    </Button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}