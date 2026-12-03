import {
  Eye,
  Truck,
  Phone,
  MapPin,
  PackageCheck,
} from 'lucide-react'

import { Button } from '@/components/ui/button'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import EmptyState from '@/components/shared/EmptyState'
import StatusBadge from '@/components/shared/StatusBadge'

import { catalogueService } from '@/services/mock/catalogueservice'

import {
  formatDate,
  formatDateTime,
} from '@/lib/formatters'

import { isPastBusinessDate } from '@/lib/businessDates'

import type { Job } from '@/types/jobtypes'

import { getDeliveryHistory } from '../utils/deliveryMetrics'

interface DeliveryTableProps {
  jobs: readonly Job[]
  now: Date
  canManageDelivery: boolean
  onView: (jobId: string) => void
  onConfirm: (jobId: string) => void
}

export default function DeliveryTable({
  jobs,
  now,
  canManageDelivery,
  onView,
  onConfirm,
}: DeliveryTableProps) {
  if (jobs.length === 0) {
    return (
      <div className="p-8">
        <EmptyState
          icon={PackageCheck}
          title="No deliveries found"
          description="There are no completed or delivered jobs matching the selected filters."
        />
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <Table className="min-w-[1080px]">
        <TableHeader className="bg-muted/30">
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-10 pl-4 text-[11px] font-semibold uppercase tracking-wide">
              Job details
            </TableHead>

            <TableHead className="h-10 text-[11px] font-semibold uppercase tracking-wide">Customer</TableHead>

            <TableHead className="h-10 text-[11px] font-semibold uppercase tracking-wide">Delivery deadline</TableHead>

            <TableHead className="h-10 text-[11px] font-semibold uppercase tracking-wide">Status</TableHead>

            <TableHead className="h-10 text-[11px] font-semibold uppercase tracking-wide">Delivered at</TableHead>

            <TableHead className="h-10 text-[11px] font-semibold uppercase tracking-wide">Delivered by</TableHead>

            <TableHead className="h-10 pr-4 text-right text-[11px] font-semibold uppercase tracking-wide">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {jobs.map((job) => {
            const customer =
              catalogueService.getCustomerById(
                job.customerId,
              )

            const product =
              catalogueService.getProductById(
                job.productId,
              )

            const deliveryHistory =
              getDeliveryHistory(job)

            const deliveredBy = deliveryHistory
              ? catalogueService.getUserById(
                  deliveryHistory.changedBy,
                )
              : null

            const overdue =
              job.status === 'completed' &&
              isPastBusinessDate(job.dueDate, now)

            return (
              <TableRow key={job.id} className="align-top">
                <TableCell className="min-w-[220px] py-3.5 pl-4">
                  <button
                    type="button"
                    onClick={() => onView(job.id)}
                    className="font-mono text-xs font-semibold text-primary hover:underline"
                  >
                    {job.jobNumber}
                  </button>

                  <p className="mt-1 max-w-[260px] truncate text-sm font-semibold">
                    {job.title}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {product?.name ?? 'Unknown product'}
                    {' · '}
                    Qty: {job.quantity}
                  </p>
                </TableCell>

                <TableCell className="min-w-[220px] py-3.5">
                  <p className="text-sm font-medium">
                    {customer?.name ?? 'Unknown customer'}
                  </p>

                  {customer?.phone && (
                    <a
                      href={`tel:${customer.phone}`}
                      className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary"
                    >
                      <Phone className="size-3" />
                      {customer.phone}
                    </a>
                  )}

                  {customer?.address && (
                    <div className="mt-1 flex items-start gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="mt-0.5 size-3 shrink-0" />

                      <span className="max-w-[220px] whitespace-normal">
                        {customer.address}
                      </span>
                    </div>
                  )}
                </TableCell>

                <TableCell className="py-3.5 whitespace-nowrap">
                  <p
                    className={
                      overdue
                        ? 'text-sm font-medium text-[#b91c1c]'
                        : 'text-sm'
                    }
                  >
                    {formatDate(job.dueDate)}
                  </p>

                  {overdue && (
                    <span className="mt-1 inline-block rounded bg-[#feecec] px-2 py-0.5 text-[10px] font-medium text-[#b91c1c]">
                      Overdue
                    </span>
                  )}
                </TableCell>

                <TableCell className="py-3.5">
                  <StatusBadge status={job.status} />
                </TableCell>

                <TableCell className="py-3.5 whitespace-nowrap">
                  <span className="text-xs text-muted-foreground">
                    {job.deliveredAt
                      ? formatDateTime(job.deliveredAt)
                      : '—'}
                  </span>
                </TableCell>

                <TableCell className="py-3.5 whitespace-nowrap">
                  <span className="text-xs text-muted-foreground">
                    {deliveryHistory
                      ? deliveredBy?.name ?? 'Unknown user'
                      : '—'}
                  </span>
                </TableCell>

                <TableCell className="py-3.5 pr-4">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={`View ${job.jobNumber}`}
                      onClick={() => onView(job.id)}
                    >
                      <Eye className="size-4" />
                    </Button>

                    {job.status === 'completed' &&
                      canManageDelivery && (
                        <Button
                          size="sm"
                          onClick={() => onConfirm(job.id)}
                        >
                          <Truck className="size-3.5" />
                          Deliver
                        </Button>
                      )}
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
