import {
  Pencil,
  LockKeyhole,
  Plus,
  Tags,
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

import StatusBadge from '@/components/shared/StatusBadge'
import EmptyState from '@/components/shared/EmptyState'

import { formatCurrency } from '@/lib/formatters'

import type { PricingRow } from '../hooks/usePricing'

interface JobPricingTableProps {
  rows: PricingRow[]
  onSelect: (jobId: string) => void
}

export default function JobPricingTable({
  rows,
  onSelect,
}: JobPricingTableProps) {
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border bg-card p-8">
        <EmptyState
          icon={Tags}
          title="No matching jobs"
          description="Change the pricing filter or search criteria."
        />
      </div>
    )
  }

  return (
    <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow>
              <TableHead>Job details</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Production status</TableHead>
              <TableHead className="text-right">
                Base price
              </TableHead>
              <TableHead className="text-right">
                Add-ons
              </TableHead>
              <TableHead className="text-right">
                Discount
              </TableHead>
              <TableHead className="text-right">
                Final price
              </TableHead>
              <TableHead>Pricing status</TableHead>
              <TableHead className="text-right">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.job.id}>
                <TableCell>
                  <p className="font-mono text-xs font-semibold text-primary">
                    {row.job.jobNumber}
                  </p>

                  <p className="mt-1 max-w-52 truncate text-sm font-medium">
                    {row.job.title}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {row.product?.name ?? 'Unknown product'}
                  </p>
                </TableCell>

                <TableCell>
                  <p className="text-sm font-medium">
                    {row.customer?.name ?? 'Unknown customer'}
                  </p>
                </TableCell>

                <TableCell>
                  <StatusBadge status={row.job.status} />
                </TableCell>

                <TableCell className="text-right tabular-nums">
                  {row.pricing
                    ? formatCurrency(row.pricing.baseAmount)
                    : '—'}
                </TableCell>

                <TableCell className="text-right tabular-nums">
                  {row.pricing
                    ? formatCurrency(
                        row.pricing.additionalAmount,
                      )
                    : '—'}
                </TableCell>

                <TableCell className="text-right tabular-nums">
                  {row.pricing
                    ? formatCurrency(
                        row.pricing.discountAmount,
                      )
                    : '—'}
                </TableCell>

                <TableCell className="text-right font-semibold tabular-nums">
                  {row.pricing
                    ? formatCurrency(
                        row.pricing.finalAmount,
                      )
                    : '—'}
                </TableCell>

                <TableCell>
                  {row.invoiced ? (
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-xs font-medium">
                      <LockKeyhole className="size-3" />
                      Invoiced
                    </span>
                  ) : row.pricing ? (
                    <span className="rounded-md bg-[#e4f2ec] px-2 py-1 text-xs font-medium text-[#267d68]">
                      Priced
                    </span>
                  ) : (
                    <span className="rounded-md bg-[#fff3db] px-2 py-1 text-xs font-medium text-[#b45309]">
                      Unpriced
                    </span>
                  )}
                </TableCell>

                <TableCell className="text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onSelect(row.job.id)}
                  >
                    {row.invoiced ? (
                      <>
                        <LockKeyhole className="size-3.5" />
                        View
                      </>
                    ) : row.pricing ? (
                      <>
                        <Pencil className="size-3.5" />
                        Edit
                      </>
                    ) : (
                      <>
                        <Plus className="size-3.5" />
                        Set price
                      </>
                    )}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  )
}