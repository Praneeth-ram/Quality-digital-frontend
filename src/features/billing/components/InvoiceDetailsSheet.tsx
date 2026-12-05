import { useState } from 'react'

import {
  Receipt,
  Printer,
  Pencil,
  Trash2,
  CircleCheck,
  LockKeyhole,
  CalendarDays,
  History,
} from 'lucide-react'

import { toast } from 'sonner'

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import { useFinanceStore } from '@/stores/financeStore'
import { useCustomerStore } from '@/stores/customerStore'
import { useJobStore } from '@/stores/jobStore'
import { usePricingStore } from '@/stores/pricingStore'

import { catalogueService } from '@/services/mock/catalogueservice'

import {
  formatCurrency,
  formatDate,
  formatDateTime,
} from '@/lib/formatters'

import {
  INVOICE_TYPE_LABELS,
  BILLING_TYPE_LABELS,
  INVOICE_STATUS_LABELS,
  INVOICE_STATUS_STYLES,
  PAYMENT_STATUS_LABELS,
} from '../config/billing'

import {
  getInvoicePaidAmount,
  getInvoiceOutstanding,
  getInvoicePaymentStatus,
} from '../utils/billingCalculator'

import { printInvoice } from '../utils/printInvoice'

import type {
  DetailedInvoice,
} from '../types/billingtypes'

interface InvoiceDetailsSheetProps {
  invoice: DetailedInvoice
  onClose: () => void
  onEdit: () => void
}

export default function InvoiceDetailsSheet({
  invoice,
  onClose,
  onEdit,
}: InvoiceDetailsSheetProps) {
  const allocations = useFinanceStore(
    (state) => state.allocations,
  )

  const auditHistory = useFinanceStore(
    (state) => state.billingAuditHistory,
  )

  const issueInvoice = useFinanceStore(
    (state) => state.issueInvoice,
  )

  const deleteDraft = useFinanceStore(
    (state) => state.deleteDraft,
  )

  const [confirmation, setConfirmation] =
    useState<'issue' | 'delete' | null>(null)

  const [confirmed, setConfirmed] =
    useState(false)

  const [error, setError] = useState('')

  const customer = invoice.customerSnapshot

  const paidAmount = getInvoicePaidAmount(
    invoice,
    allocations,
  )

  const outstanding = getInvoiceOutstanding(
    invoice,
    allocations,
  )

  const paymentStatus = getInvoicePaymentStatus(
    invoice,
    allocations,
  )

  const history = auditHistory.filter(
    (entry) =>
      entry.invoiceId === invoice.id,
  )

  function requestConfirmation(
    action: 'issue' | 'delete',
  ) {
    setConfirmation(action)
    setConfirmed(false)
    setError('')
  }

  function handleConfirm() {
    if (!confirmed || !confirmation) return

    try {
      if (confirmation === 'delete') {
        deleteDraft(invoice.id)

        toast.success('Invoice draft deleted.')

        onClose()
        return
      }

      const currentCustomer =
        useCustomerStore
          .getState()
          .customers.find(
            (item) =>
              item.id === invoice.customerId,
          )

      if (!currentCustomer) {
        throw new Error('Customer not found.')
      }

      const pricingStore =
        usePricingStore.getState()

      pricingStore.initialize()

      const issued = issueInvoice(
        invoice.id,
        {
          customer: currentCustomer,

          jobs: useJobStore.getState().jobs,

          pricing:
            usePricingStore.getState().jobPricing,
        },
      )

      toast.success(
        `${issued.invoiceNumber} issued successfully.`,
      )

      setConfirmation(null)
      setConfirmed(false)
      setError('')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to complete action.',
      )
    }
  }

  function handlePrint() {
    try {
      printInvoice(invoice)
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : 'Unable to print invoice.',
      )
    }
  }

  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent
        side="right"
        variant="modal"
        className="flex flex-col gap-0 overflow-hidden bg-background p-0"
      >
        <SheetHeader className="shrink-0 border-b bg-card p-5 pr-12">
          <div className="flex items-center gap-2">
            <Receipt className="size-4 text-primary" />

            <span className="font-mono text-xs text-muted-foreground">
              {invoice.invoiceNumber ||
                'Unissued invoice draft'}
            </span>
          </div>

          <SheetTitle className="text-xl">
            Invoice details
          </SheetTitle>

          <SheetDescription>
            {customer.name} ·{' '}
            {
              BILLING_TYPE_LABELS[
                invoice.billingType
              ]
            }
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
          <section className="rounded-xl bg-[#18211f] p-5 text-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-white/60">
                {
                  INVOICE_TYPE_LABELS[
                    invoice.invoiceType
                  ]
                }
              </p>

              <span
                className={`rounded-md px-2 py-1 text-xs font-medium ${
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
            </div>

            <p className="mt-4 text-xs text-white/60">
              Invoice total
            </p>

            <p className="mt-1 text-3xl font-bold tabular-nums">
              {formatCurrency(
                invoice.totalAmount,
              )}
            </p>

            {invoice.status === 'issued' && (
              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/10 pt-4">
                <div>
                  <p className="text-xs text-white/60">
                    Paid amount
                  </p>

                  <p className="mt-1 text-lg font-semibold text-[#8fd5b9]">
                    {formatCurrency(paidAmount)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-white/60">
                    Outstanding
                  </p>

                  <p className="mt-1 text-lg font-semibold text-[#f5bc7e]">
                    {formatCurrency(outstanding)}
                  </p>
                </div>

                <p className="col-span-2 text-xs text-white/60">
                  Payment status:{' '}
                  {
                    PAYMENT_STATUS_LABELS[
                      paymentStatus
                    ]
                  }
                </p>
              </div>
            )}
          </section>

          <div className="grid gap-3 sm:grid-cols-2">
            <section className="space-y-2.5 rounded-xl border bg-card p-4 shadow-sm">
              <h3 className="text-sm font-semibold">
                Bill to
              </h3>

              <p className="font-semibold">
                {customer.name}
              </p>

              <p className="text-sm text-muted-foreground">
                {customer.contactPerson}
              </p>

              <p className="text-sm text-muted-foreground">
                {customer.address}
              </p>

              <p className="text-xs">
                Phone: {customer.phone}
              </p>

              <p className="text-xs">
                {invoice.invoiceType === 'gst'
                  ? `GSTIN: ${customer.gstin || 'Not provided'}`
                  : 'Non-GST billing · GST not charged'}
              </p>
            </section>

            <section className="space-y-2.5 rounded-xl border bg-card p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <CalendarDays className="size-4 text-primary" />

                <h3 className="text-sm font-semibold">
                  Billing information
                </h3>
              </div>

              <p className="text-xs text-muted-foreground">
                Billing period
              </p>

              <p className="text-sm font-medium">
                {formatDate(invoice.periodStart)}
                {' — '}
                {formatDate(invoice.periodEnd)}
              </p>

              <p className="text-xs text-muted-foreground">
                Created:{' '}
                {formatDateTime(
                  invoice.createdAt,
                )}
              </p>

              <p className="text-xs text-muted-foreground">
                Issued:{' '}
                {invoice.issuedAt
                  ? formatDateTime(
                      invoice.issuedAt,
                    )
                  : 'Not issued'}
              </p>

              <p className="text-xs">
                {invoice.lines.length} billed jobs
              </p>
            </section>
          </div>

          <section className="overflow-hidden rounded-xl border bg-card">
            <h3 className="border-b bg-muted/20 px-4 py-3 text-sm font-semibold">
              Invoice line items
            </h3>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow>
                    <TableHead>Job</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Base</TableHead>
                    <TableHead>Add-ons</TableHead>
                    <TableHead>Discount</TableHead>

                    <TableHead className="text-right">
                      Amount
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {invoice.lines.map((line) => (
                    <TableRow key={line.jobId}>
                      <TableCell>
                        <p className="font-mono text-xs text-primary">
                          {line.jobNumber}
                        </p>

                        <p className="mt-1 text-xs font-medium">
                          {line.description}
                        </p>

                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {line.productName}
                        </p>
                      </TableCell>

                      <TableCell className="text-right tabular-nums">
                        {line.quantity}
                      </TableCell>

                      <TableCell className="text-right tabular-nums">
                        {formatCurrency(
                          line.baseAmount,
                        )}
                      </TableCell>

                      <TableCell className="text-right tabular-nums">
                        {formatCurrency(
                          line.additionalAmount,
                        )}
                      </TableCell>

                      <TableCell className="text-right tabular-nums">
                        {formatCurrency(
                          line.discountAmount,
                        )}
                      </TableCell>

                      <TableCell className="text-right font-semibold">
                        {formatCurrency(
                          line.amount,
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="ml-auto max-w-sm space-y-2.5 border-t bg-muted/10 p-4 sm:p-5">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  Subtotal
                </span>

                <span>
                  {formatCurrency(
                    invoice.subtotal,
                  )}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {invoice.invoiceType === 'gst'
                    ? `GST (${invoice.taxRate}%)`
                    : 'Tax'}
                </span>

                <span>
                  {formatCurrency(
                    invoice.invoiceType === 'gst'
                      ? invoice.taxAmount
                      : 0,
                  )}
                </span>
              </div>

              <div className="flex justify-between border-t pt-4 font-bold">
                <span>Invoice total</span>

                <span className="text-primary">
                  {formatCurrency(
                    invoice.totalAmount,
                  )}
                </span>
              </div>
            </div>
          </section>

          {invoice.notes && (
            <section className="rounded-xl border bg-card p-4">
              <h3 className="text-sm font-semibold">
                Invoice notes
              </h3>

              <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">
                {invoice.notes}
              </p>
            </section>
          )}

          <section className="space-y-4 rounded-xl border bg-card p-4">
            <div className="flex items-center gap-2">
              <History className="size-4 text-primary" />

              <h3 className="text-sm font-semibold">
                Billing activity
              </h3>
            </div>

            {history.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No recorded billing activity.
              </p>
            ) : (
              history.map((entry) => (
                <div
                  key={entry.id}
                  className="border-l-2 border-primary/30 pl-4"
                >
                  <p className="text-sm font-medium capitalize">
                    {entry.action.replaceAll('_', ' ')}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {
                      catalogueService.getUserById(
                        entry.performedBy,
                      )?.name ??
                      entry.performedBy
                    }
                    {' · '}
                    {formatDateTime(
                      entry.performedAt,
                    )}
                  </p>
                </div>
              ))
            )}
          </section>

          {invoice.status === 'issued' && (
            <div className="flex items-start gap-2 rounded-lg border bg-muted/40 p-4">
              <LockKeyhole className="mt-0.5 size-4 shrink-0" />

              <p className="text-xs leading-relaxed text-muted-foreground">
                This invoice has been issued.
                Its invoice number, job prices and billing
                amounts are locked.
              </p>
            </div>
          )}

          {confirmation && (
            <section className="space-y-4 rounded-xl border border-primary/40 bg-card p-5">
              <h3 className="font-semibold">
                {confirmation === 'issue'
                  ? 'Confirm invoice issuance'
                  : 'Confirm draft deletion'}
              </h3>

              <p className="text-sm text-muted-foreground">
                {confirmation === 'issue'
                  ? 'Issuing this invoice assigns a permanent invoice number and locks its billed job prices.'
                  : 'Deleting this draft releases its reserved jobs for future billing.'}
              </p>

              <label className="flex cursor-pointer items-start gap-3">
                <Checkbox
                  checked={confirmed}
                  onCheckedChange={(value) =>
                    setConfirmed(value === true)
                  }
                />

                <span className="text-sm">
                  I have reviewed the invoice and
                  confirm this action.
                </span>
              </label>

              {error && (
                <p
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setConfirmation(null)
                    setConfirmed(false)
                    setError('')
                  }}
                >
                  Cancel
                </Button>

                <Button
                  variant={
                    confirmation === 'delete'
                      ? 'destructive'
                      : 'default'
                  }
                  disabled={!confirmed}
                  onClick={handleConfirm}
                >
                  {confirmation === 'issue'
                    ? 'Confirm issuance'
                    : 'Delete draft'}
                </Button>
              </div>
            </section>
          )}
        </div>

        <footer className="shrink-0 border-t bg-card p-4">
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              variant="outline"
              onClick={onClose}
            >
              Close
            </Button>

            {invoice.status === 'draft' && (
              <>
                <Button
                  variant="outline"
                  onClick={() =>
                    requestConfirmation('delete')
                  }
                >
                  <Trash2 className="size-4" />
                  Delete
                </Button>

                <Button
                  variant="outline"
                  onClick={onEdit}
                >
                  <Pencil className="size-4" />
                  Edit draft
                </Button>

                <Button
                  onClick={() =>
                    requestConfirmation('issue')
                  }
                >
                  <CircleCheck className="size-4" />
                  Issue invoice
                </Button>
              </>
            )}

            {invoice.status === 'issued' && (
              <Button onClick={handlePrint}>
                <Printer className="size-4" />
                Print / Save PDF
              </Button>
            )}
          </div>
        </footer>
      </SheetContent>
    </Sheet>
  )
}
