import {
  Eye,
  Wallet,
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

import {
  formatCurrency,
  formatDate,
} from '@/lib/formatters'

import {
  PAYMENT_METHOD_LABELS,
} from '../config/payments'

import {
  getPaymentAllocationSummary,
} from '../utils/paymentMetrics'

import type {
  Payment,
  PaymentAllocation,
} from '@/types/financetypes'

import type {
  Customer,
} from '@/types/customertypes'

interface PaymentsTableProps {
  payments: readonly Payment[]
  allocations: readonly PaymentAllocation[]
  customerMap: ReadonlyMap<string, Customer>
  onView: (paymentId: string) => void
}

export default function PaymentsTable({
  payments,
  allocations,
  customerMap,
  onView,
}: PaymentsTableProps) {
  if (payments.length === 0) {
    return (
      <EmptyState
        icon={Wallet}
        title="No payments found"
        description="Record a payment or change your filters."
      />
    )
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/30">
            <TableHead>Payment</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Received date</TableHead>
            <TableHead>Method</TableHead>
            <TableHead>Reference</TableHead>
            <TableHead className="text-right">
              Amount
            </TableHead>
            <TableHead className="text-right">
              Allocated
            </TableHead>
            <TableHead className="text-right">
              Unallocated
            </TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>

        <TableBody>
          {payments.map((payment) => {
            const customer = customerMap.get(
              payment.customerId,
            )

            const summary =
              getPaymentAllocationSummary(
                payment,
                allocations,
              )

            return (
              <TableRow key={payment.id}>
                <TableCell>
                  <span
                    title={payment.id}
                    className="font-mono text-xs font-medium text-primary"
                  >
                    {payment.id.length > 18
                      ? `${payment.id.slice(0, 16)}…`
                      : payment.id}
                  </span>
                </TableCell>

                <TableCell>
                  <p className="font-medium">
                    {customer?.name ?? 'Unknown customer'}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {customer?.phone}
                  </p>
                </TableCell>

                <TableCell className="whitespace-nowrap text-xs font-normal tabular-nums text-muted-foreground">
                  {formatDate(payment.receivedAt)}
                </TableCell>

                <TableCell>
                  <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium">
                    {PAYMENT_METHOD_LABELS[payment.method]}
                  </span>
                </TableCell>

                <TableCell className="text-xs text-muted-foreground">
                  {payment.reference || '—'}
                </TableCell>

                <TableCell className="text-right font-medium whitespace-nowrap tabular-nums text-[#267d68]">
                  {formatCurrency(payment.amount)}
                </TableCell>

                <TableCell className="text-right font-normal whitespace-nowrap tabular-nums">
                  {formatCurrency(
                    summary.allocatedAmount,
                  )}
                </TableCell>

                <TableCell className="text-right font-normal whitespace-nowrap tabular-nums">
                  <span
                    className={
                      summary.unallocatedAmount > 0
                        ? 'font-medium text-[#b45309]'
                        : 'text-muted-foreground'
                    }
                  >
                    {formatCurrency(
                      summary.unallocatedAmount,
                    )}
                  </span>
                </TableCell>

                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="View payment details"
                    onClick={() => onView(payment.id)}
                  >
                    <Eye className="size-4" />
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