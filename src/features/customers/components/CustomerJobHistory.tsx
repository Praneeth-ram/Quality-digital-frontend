import { ClipboardList } from 'lucide-react'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import { Button } from '@/components/ui/button'

import StatusBadge from '@/components/shared/StatusBadge'
import EmptyState from '@/components/shared/EmptyState'

import { catalogueService } from '@/services/mock/catalogueservice'

import { formatDate } from '@/lib/formatters'

import type { Job } from '@/types/jobtypes'

interface CustomerJobHistoryProps {
  jobs: readonly Job[]
  onViewJob: (jobId: string) => void
}

export default function CustomerJobHistory({
  jobs,
  onViewJob,
}: CustomerJobHistoryProps) {
  if (jobs.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="No job history"
        description="Jobs created for this customer will appear here."
      />
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/30">
            <TableHead>Job number</TableHead>
            <TableHead>Job details</TableHead>
            <TableHead>Quantity</TableHead>
            <TableHead>Created date</TableHead>
            <TableHead>Due date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {jobs.map((job) => {
            const product = catalogueService.getProductById(
              job.productId,
            )

            return (
              <TableRow key={job.id}>
                <TableCell className="font-mono text-xs font-semibold text-primary">
                  {job.jobNumber}
                </TableCell>

                <TableCell className="min-w-[200px]">
                  <p className="text-sm font-medium">
                    {job.title}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {product?.name ?? 'Unknown product'}
                  </p>
                </TableCell>

                <TableCell>{job.quantity}</TableCell>

                <TableCell className="text-xs">
                  {formatDate(job.createdAt)}
                </TableCell>

                <TableCell className="text-xs">
                  {formatDate(job.dueDate)}
                </TableCell>

                <TableCell>
                  <StatusBadge status={job.status} />
                </TableCell>

                <TableCell className="text-right">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onViewJob(job.id)}
                  >
                    View job
                  </Button>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}