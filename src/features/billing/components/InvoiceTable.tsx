import {
  Eye,
  Pencil,
  Receipt,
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
  BILLING_TYPE_LABELS,
  INVOICE_TYPE_LABELS,
  INVOICE_STATUS_LABELS,
  INVOICE_STATUS_STYLES,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_STYLES,
} from '../config/billing'

import type {
  InvoiceRow,
} from '../hooks/useBilling'

interface InvoiceTableProps {
  rows: InvoiceRow[]

  onView: (invoiceId: string) => void
  onEdit: (invoiceId: string) => void
}

export default function InvoiceTable({
  rows,
  onView,
  onEdit,
}: InvoiceTableProps) {
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border bg-card p-10">
        <EmptyState
          icon={Receipt}
          title="No invoices found"
          description="Create an invoice or change the current filters."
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
              <TableHead>Invoice</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Billing type</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Jobs</TableHead>

              <TableHead className="text-right">
                Total
              </TableHead>

              <TableHead className="text-right">
                Paid
              </TableHead>

              <TableHead className="text-right">
                Outstanding
              </TableHead>

              <TableHead>Status</TableHead>
              <TableHead>Payment</TableHead>

              <TableHead className="text-right">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {rows.map((row) => {
              const { invoice } = row

              return (
                <TableRow key={invoice.id}>
                  <TableCell>
                    <p className="font-mono text-xs font-semibold text-primary">
                      {invoice.invoiceNumber ||
                        `DRAFT-${invoice.id.slice(0, 8).toUpperCase()}`}
                    </p>

                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {
                        INVOICE_TYPE_LABELS[
                          invoice.invoiceType
                        ]
                      }
                    </p>
                  </TableCell>

                  <TableCell>
                    <p className="font-medium">
                      {invoice.customerSnapshot.name}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {invoice.customerSnapshot.phone}
                    </p>
                  </TableCell>

                  <TableCell className="text-xs">
                    {
                      BILLING_TYPE_LABELS[
                        invoice.billingType
                      ]
                    }
                  </TableCell>

                  <TableCell className="whitespace-nowrap text-xs">
                    {formatDate(
                      invoice.issuedAt ??
                        invoice.createdAt,
                    )}
                  </TableCell>

                  <TableCell>
                    {invoice.jobIds.length}
                  </TableCell>

                  <TableCell className="text-right font-semibold tabular-nums">
                    {formatCurrency(
                      invoice.totalAmount,
                    )}
                  </TableCell>

                  <TableCell className="text-right tabular-nums text-[#267d68]">
                    {invoice.status === 'issued'
                      ? formatCurrency(
                          row.paidAmount,
                        )
                      : '—'}
                  </TableCell>

                  <TableCell className="text-right tabular-nums">
                    {invoice.status === 'issued'
                      ? formatCurrency(
                          row.outstanding,
                        )
                      : '—'}
                  </TableCell>

                  <TableCell>
                    <span
                      className={`whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium ${
                        INVOICE_STATUS_STYLES[
                          invoice.status
                        ]
                      }`}
                    >
                      {
                        INVOICE_STATUS_LABELS[
                          invoice.status
                        ]
                      }
                    </span>
                  </TableCell>

                  <TableCell>
                    <span
                      className={`whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium ${
                        PAYMENT_STATUS_STYLES[
                          row.paymentStatus
                        ]
                      }`}
                    >
                      {
                        PAYMENT_STATUS_LABELS[
                          row.paymentStatus
                        ]
                      }
                    </span>
                  </TableCell>

                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="View invoice"
                        onClick={() =>
                          onView(invoice.id)
                        }
                      >
                        <Eye className="size-4" />
                      </Button>

                      {invoice.status === 'draft' && (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Edit draft"
                          onClick={() =>
                            onEdit(invoice.id)
                          }
                        >
                          <Pencil className="size-4" />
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
    </section>
  )
}