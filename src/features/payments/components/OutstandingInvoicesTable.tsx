import {
  ReceiptText,
  IndianRupee,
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

import { cn } from '@/lib/utils'

import {
  PAYMENT_STATUS_STYLES,
} from '../config/payments'

import type {
  InvoiceBalance,
} from '../utils/paymentMetrics'

import type {
  Customer,
} from '@/types/customertypes'

interface OutstandingInvoicesTableProps {
  invoices: readonly InvoiceBalance[]
  customerMap: ReadonlyMap<string, Customer>

  onRecordPayment: (
    customerId: string,
    invoiceId: string,
  ) => void
}

export default function OutstandingInvoicesTable({
  invoices,
  customerMap,
  onRecordPayment,
}: OutstandingInvoicesTableProps) {
  if (invoices.length === 0) {
    return (
      <EmptyState
        icon={ReceiptText}
        title="No outstanding invoices"
        description="No unpaid or partially paid invoices match the current filters."
      />
    )
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/30">
            <TableHead>Invoice</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Issued date</TableHead>
            <TableHead>Type</TableHead>

            <TableHead className="text-right">
              Invoice total
            </TableHead>

            <TableHead className="text-right">
              Paid amount
            </TableHead>

            <TableHead className="text-right">
              Outstanding
            </TableHead>

            <TableHead>Status</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>

        <TableBody>
          {invoices.map((item) => {
            const { invoice } = item

            const customer = customerMap.get(
              invoice.customerId,
            )

            return (
              <TableRow key={invoice.id}>
                <TableCell className="font-mono text-xs font-semibold">
                  {invoice.invoiceNumber}
                </TableCell>

                <TableCell>
                  <p className="font-medium">
                    {customer?.name ?? 'Unknown customer'}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {customer?.phone}
                  </p>
                </TableCell>

                <TableCell className="whitespace-nowrap text-xs tabular-nums">
                  {formatDate(
                    invoice.issuedAt ??
                      invoice.createdAt,
                  )}
                </TableCell>

                <TableCell>
                  <span
                    className={
                      invoice.invoiceType === 'gst'
                        ? 'rounded-md bg-[#e8efff] px-2 py-0.5 text-xs font-medium text-[#2563eb]'
                        : 'rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground'
                    }
                  >
                    {invoice.invoiceType === 'gst'
                      ? 'GST'
                      : 'Non-GST'}
                  </span>
                </TableCell>

                <TableCell className="text-right whitespace-nowrap tabular-nums">
                  {formatCurrency(
                    invoice.totalAmount,
                  )}
                </TableCell>

                <TableCell className="text-right whitespace-nowrap tabular-nums text-[#267d68]">
                  <div>{formatCurrency(item.paidAmount)}</div>
                  {item.paidAmount > 0 && invoice.totalAmount > 0 && (
                    <div className="mt-1 ml-auto h-1 w-16 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-[#267d68]"
                        style={{
                          width: `${Math.min(100, Math.round((item.paidAmount / invoice.totalAmount) * 100))}%`,
                        }}
                      />
                    </div>
                  )}
                </TableCell>

                <TableCell className="text-right font-semibold whitespace-nowrap tabular-nums text-[#b45309]">
                  {formatCurrency(
                    item.outstandingAmount,
                  )}
                </TableCell>

                <TableCell>
                  <span
                    className={cn(
                      'rounded-md px-2 py-1 text-xs font-medium capitalize',
                      PAYMENT_STATUS_STYLES[
                        item.paymentStatus
                      ],
                    )}
                  >
                    {item.paymentStatus}
                  </span>
                </TableCell>

                <TableCell>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      onRecordPayment(
                        invoice.customerId,
                        invoice.id,
                      )
                    }
                  >
                    <IndianRupee className="size-3.5" />
                    Receive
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