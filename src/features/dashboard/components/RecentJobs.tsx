import {
  ArrowRight,
  ClipboardList,
} from 'lucide-react'

import { Link } from 'react-router-dom'

import StatusBadge from '@/components/shared/StatusBadge'
import EmptyState from '@/components/shared/EmptyState'

import { catalogueService } from '@/services/mock/catalogueservice'

import { formatDate } from '@/lib/formatters'

import type { Job } from '@/types/jobtypes'

import { isOverdue } from '../utils/dashboardMetrics'

interface RecentJobsProps {
  jobs: readonly Job[]
  now: Date
}

export default function RecentJobs({
  jobs,
  now,
}: RecentJobsProps) {
  return (
    <section className="min-w-0 overflow-hidden rounded-xl border bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList className="size-5 text-primary" />

            <h2 className="font-semibold">
              Recent jobs
            </h2>
          </div>

          <p className="mt-1 text-xs text-muted-foreground">
            Latest orders entering your production workspace
          </p>
        </div>

        <Link
          to="/jobs"
          className="inline-flex items-center gap-1 text-sm font-medium text-[#b74a20] hover:underline"
        >
          View all jobs

          <ArrowRight className="size-4" />
        </Link>
      </div>

      {jobs.length === 0 ? (
        <EmptyState
          title="No jobs yet"
          description="Create your first print job to start managing production."
          icon={ClipboardList}
          action={
            <Link
              to="/jobs/create"
              className="text-sm font-medium text-[#b74a20] hover:underline"
            >
              Create a job
            </Link>
          }
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-y bg-muted/50">
              <tr>
                <th className="px-5 py-3 text-xs font-medium text-muted-foreground">
                  Job ID
                </th>

                <th className="px-5 py-3 text-xs font-medium text-muted-foreground">
                  Job / Customer
                </th>

                <th className="px-5 py-3 text-xs font-medium text-muted-foreground">
                  Product
                </th>

                <th className="px-5 py-3 text-xs font-medium text-muted-foreground">
                  Status
                </th>

                <th className="px-5 py-3 text-xs font-medium text-muted-foreground">
                  Due date
                </th>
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

                const overdue = isOverdue(job, now)

                return (
                  <tr
                    key={job.id}
                    className="border-b transition-colors last:border-0 hover:bg-muted/30"
                  >
                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="font-mono text-xs font-semibold">
                        {job.jobNumber}
                      </span>

                      {job.priority === 'urgent' && (
                        <p className="mt-1 text-[11px] font-medium text-[#b91c1c]">
                          Urgent
                        </p>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium">
                        {job.title}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {customer?.name ??
                          'Unknown customer'}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-foreground">
                      {product?.name ??
                        'Unknown product'}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={job.status} />
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <p
                        className={`text-xs font-medium ${
                          overdue
                            ? 'text-[#b91c1c]'
                            : 'text-muted-foreground'
                        }`}
                      >
                        {formatDate(job.dueDate)}
                      </p>

                      {overdue && (
                        <p className="mt-1 text-[11px] text-[#b91c1c]">
                          Overdue
                        </p>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between border-t px-5 py-3">
        <p className="text-xs text-muted-foreground">
          Showing {jobs.length} recent jobs
        </p>

        <span className="text-xs text-muted-foreground">
          Quality Digital Signs
        </span>
      </div>
    </section>
  )
}