import { useState } from 'react'

import {
  Printer,
  Pencil,
  Trash2,
  CircleCheck,
  LockKeyhole,
  History,
} from 'lucide-react'

import { toast } from 'sonner'

import {
  Sheet,
  SheetContent,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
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

import type { DetailedInvoice } from '../types/billingtypes'

interface InvoiceDetailsSheetProps {
  invoice: DetailedInvoice
  onClose: () => void
  onEdit: () => void
}

type InvoiceTab = 'overview' | 'activity'

export default function InvoiceDetailsSheet({
  invoice,
  onClose,
  onEdit,
}: InvoiceDetailsSheetProps) {
  const allocations = useFinanceStore((state) => state.allocations)
  const auditHistory = useFinanceStore((state) => state.billingAuditHistory)
  const issueInvoice = useFinanceStore((state) => state.issueInvoice)
  const deleteDraft = useFinanceStore((state) => state.deleteDraft)

  const [activeTab, setActiveTab] = useState<InvoiceTab>('overview')
  const [confirmation, setConfirmation] = useState<'issue' | 'delete' | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  const [error, setError] = useState('')

  const customer = invoice.customerSnapshot
  const paidAmount = getInvoicePaidAmount(invoice, allocations)
  const outstanding = getInvoiceOutstanding(invoice, allocations)
  const paymentStatus = getInvoicePaymentStatus(invoice, allocations)

  const history = auditHistory
    .filter((entry) => entry.invoiceId === invoice.id)
    .sort((a, b) => new Date(b.performedAt).getTime() - new Date(a.performedAt).getTime())

  const isIssued = invoice.status === 'issued'
  const paidPct =
    invoice.totalAmount > 0
      ? Math.min(100, Math.round((paidAmount / invoice.totalAmount) * 100))
      : 0

  function requestConfirmation(action: 'issue' | 'delete') {
    setConfirmation(action)
    setConfirmed(false)
    setError('')
  }

  function handleConfirm() {
    if (!confirmed || !confirmation) return

    try {
      if (confirmation === 'delete') {
        deleteDraft(invoice.id)
        toast.success('Draft invoice deleted.')
        setConfirmation(null)
        onClose()
      } else {
        issueInvoice(invoice.id, {
          customer: useCustomerStore.getState().customers.find((c) => c.id === invoice.customerId),
          jobs: useJobStore.getState().jobs,
          pricing: usePricingStore.getState().jobPricing,
        })
        toast.success('Invoice issued successfully.')
        setConfirmation(null)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed.')
    }
  }

  return (
    <>
      <Sheet
        open
        onOpenChange={(open) => {
          if (!open) onClose()
        }}
      >
        <SheetContent
          side="right"
          variant="modal"
          className="flex w-full flex-col gap-0 overflow-hidden bg-background p-0 sm:max-w-[1060px]"
        >
          {/* Fixed Header */}
          <header className="shrink-0 border-b bg-card px-6 py-4 pr-12">
            <div className="flex flex-wrap items-center gap-2.5">
              <SheetTitle className="font-mono text-xl font-semibold tracking-tight sm:text-2xl">
                {invoice.invoiceNumber}
              </SheetTitle>
              <span
                className={`rounded-md px-2 py-0.5 text-xs font-medium ${INVOICE_STATUS_STYLES[invoice.status]}`}
              >
                {INVOICE_STATUS_LABELS[invoice.status]}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">{customer.name}</span>
              <span>·</span>
              <span>{BILLING_TYPE_LABELS[invoice.billingType]}</span>
              <span>·</span>
              <span>{INVOICE_TYPE_LABELS[invoice.invoiceType]}</span>
              <span>·</span>
              <span>{PAYMENT_STATUS_LABELS[paymentStatus]}</span>
            </div>
          </header>

          {/* Underline-style Navigation Tabs */}
          <nav className="shrink-0 border-b bg-card px-6">
            <div className="flex gap-6">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className={`border-b-2 py-3 text-sm font-medium transition-colors ${
                  activeTab === 'overview'
                    ? 'border-primary text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                Invoice Overview
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('activity')}
                className={`flex items-center gap-1.5 border-b-2 py-3 text-sm font-medium transition-colors ${
                  activeTab === 'activity'
                    ? 'border-primary text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                Billing Activity
                <span className="rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-normal text-muted-foreground tabular-nums">
                  {history.length}
                </span>
              </button>
            </div>
          </nav>

          {/* Scrollable Content Area */}
          <div className="min-h-0 flex-1 overflow-y-auto p-6">
            {activeTab === 'overview' && (
              <div className="space-y-5">
                {/* Financial Summary */}
                <section className="rounded-xl border bg-card p-5">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-lg border bg-muted/20 p-3.5">
                      <p className="text-xs text-muted-foreground">Invoice Total</p>
                      <p className="mt-1 text-lg font-medium tabular-nums">
                        {formatCurrency(invoice.totalAmount)}
                      </p>
                    </div>
                    <div className="rounded-lg border bg-muted/20 p-3.5">
                      <p className="text-xs text-muted-foreground">Paid Amount</p>
                      <p className="mt-1 text-lg font-medium text-[#267d68] tabular-nums">
                        {formatCurrency(paidAmount)}
                      </p>
                    </div>
                    <div className="rounded-lg border bg-muted/20 p-3.5">
                      <p className="text-xs text-muted-foreground">Outstanding Amount</p>
                      <p className="mt-1 text-lg font-medium text-[#e96532] tabular-nums">
                        {formatCurrency(outstanding)}
                      </p>
                    </div>
                  </div>

                  {isIssued && (
                    <div className="mt-4 space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Payment progress</span>
                        <span className="font-medium text-foreground tabular-nums">{paidPct}% paid</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-[#267d68] transition-all"
                          style={{ width: `${paidPct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </section>

                {/* Customer & Billing Info */}
                <div className="grid gap-5 md:grid-cols-2">
                  <section className="rounded-xl border bg-card p-5">
                    <h3 className="mb-3 text-sm font-medium">Customer Details</h3>
                    <div className="space-y-2 text-[13px]">
                      <p className="font-medium text-foreground">{customer.name}</p>
                      {customer.phone && <p className="text-muted-foreground">{customer.phone}</p>}
                      {customer.address && <p className="text-muted-foreground">{customer.address}</p>}
                      {customer.gstin && (
                        <p className="text-xs text-muted-foreground">
                          GSTIN: <span className="font-mono text-foreground">{customer.gstin}</span>
                        </p>
                      )}
                    </div>
                  </section>

                  <section className="rounded-xl border bg-card p-5">
                    <h3 className="mb-3 text-sm font-medium">Billing Information</h3>
                    <div className="grid grid-cols-2 gap-3 text-[13px]">
                      <div>
                        <p className="text-xs text-muted-foreground">Created date</p>
                        <p className="mt-0.5 tabular-nums">{formatDate(invoice.createdAt)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Issued date</p>
                        <p className="mt-0.5 tabular-nums">
                          {invoice.issuedAt ? formatDate(invoice.issuedAt) : 'Draft'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Billing cycle</p>
                        <p className="mt-0.5">{BILLING_TYPE_LABELS[invoice.billingType]}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Tax format</p>
                        <p className="mt-0.5">{INVOICE_TYPE_LABELS[invoice.invoiceType]}</p>
                      </div>
                    </div>
                  </section>
                </div>

                {/* Line Items Table */}
                <section className="overflow-hidden rounded-xl border bg-card">
                  <div className="border-b bg-muted/20 px-5 py-3">
                    <h3 className="text-sm font-medium">Invoice Line Items</h3>
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        <TableHead className="font-medium">Job</TableHead>
                        <TableHead className="font-medium">Description</TableHead>
                        <TableHead className="text-right font-medium">Qty</TableHead>
                        <TableHead className="text-right font-medium">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {invoice.lines.map((item) => (
                        <TableRow key={item.jobId}>
                          <TableCell className="font-mono text-xs font-medium text-primary">
                            {item.jobNumber}
                          </TableCell>
                          <TableCell className="text-[13px]">{item.description}</TableCell>
                          <TableCell className="text-right text-[13px] tabular-nums">
                            {item.quantity}
                          </TableCell>
                          <TableCell className="text-right text-[13px] font-medium tabular-nums">
                            {formatCurrency(item.amount)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>

                  <div className="grid gap-4 border-t bg-muted/10 p-5 md:grid-cols-2">
                    <div>
                      {invoice.notes && (
                        <>
                          <p className="text-xs font-medium text-muted-foreground">Notes</p>
                          <p className="mt-1 text-[13px] text-muted-foreground">{invoice.notes}</p>
                        </>
                      )}
                    </div>
                    <div className="space-y-1.5 text-[13px] md:ml-auto md:w-64">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span className="tabular-nums">{formatCurrency(invoice.subtotal)}</span>
                      </div>
                      {invoice.invoiceType === 'gst' && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">GST ({invoice.taxRate}%)</span>
                          <span className="tabular-nums">{formatCurrency(invoice.taxAmount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between border-t pt-2 text-sm font-medium">
                        <span>Total</span>
                        <span className="text-[#e96532] tabular-nums">
                          {formatCurrency(invoice.totalAmount)}
                        </span>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {activeTab === 'activity' && (
              <section className="rounded-xl border bg-card p-5">
                <div className="mb-4 flex items-center gap-2">
                  <History className="size-4 text-primary" />
                  <h3 className="text-sm font-medium">Billing Activity</h3>
                </div>

                {history.length > 0 ? (
                  <div className="relative space-y-5 pl-6">
                    <div
                      aria-hidden="true"
                      className="absolute top-2 bottom-2 left-[7px] w-px bg-border"
                    />
                    {history.map((entry, index) => {
                      const actor = catalogueService.getUserById(entry.performedBy)
                      const isLatest = index === 0
                      return (
                        <div key={entry.id} className="relative flex items-start justify-between gap-4">
                          <span
                            className={`absolute top-1 -left-6 size-3.5 rounded-full border-2 border-card ${
                              isLatest ? 'bg-[#e96532]' : 'bg-muted-foreground/40'
                            }`}
                          />
                          <div>
                            <p className={`text-[13px] ${isLatest ? 'font-medium text-foreground' : 'text-foreground'}`}>
                              {entry.action}
                            </p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              By {actor?.name ?? entry.performedBy}
                            </p>
                          </div>
                          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                            {formatDateTime(entry.performedAt)}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">No billing activity recorded yet.</p>
                )}
              </section>
            )}
          </div>

          {/* Sticky Action Footer */}
          <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t bg-card px-6 py-3">
            <div>
              {!isIssued ? (
                <Button
                  type="button"
                  variant="outline"
                  className="border-destructive/30 text-destructive hover:bg-destructive/10"
                  onClick={() => requestConfirmation('delete')}
                >
                  <Trash2 className="size-4" />
                  Delete Draft
                </Button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <LockKeyhole className="size-3.5" />
                  Issued invoice locked
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Close
              </Button>
              {!isIssued ? (
                <>
                  <Button type="button" variant="outline" onClick={onEdit}>
                    <Pencil className="size-4" />
                    Edit Draft
                  </Button>
                  <Button type="button" onClick={() => requestConfirmation('issue')}>
                    <CircleCheck className="size-4" />
                    Issue Invoice
                  </Button>
                </>
              ) : (
                <Button type="button" onClick={() => printInvoice(invoice)}>
                  <Printer className="size-4" />
                  Print / Save PDF
                </Button>
              )}
            </div>
          </footer>
        </SheetContent>
      </Sheet>

      {/* Focused Confirmation Dialog */}
      <Dialog
        open={confirmation !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmation(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {confirmation === 'delete' ? 'Delete draft invoice?' : 'Issue invoice?'}
            </DialogTitle>
            <DialogDescription>
              {confirmation === 'delete'
                ? 'This draft invoice will be permanently removed. Linked jobs will become available for billing again.'
                : 'Issuing this invoice will lock its pricing and record it in the customer ledger.'}
            </DialogDescription>
          </DialogHeader>

          {error && (
            <p className="rounded-md bg-error-background p-2.5 text-xs text-error">{error}</p>
          )}

          <label className="flex cursor-pointer items-center gap-2.5 text-xs">
            <Checkbox
              checked={confirmed}
              onCheckedChange={(checked) => setConfirmed(checked === true)}
            />
            <span>
              {confirmation === 'delete'
                ? 'I confirm I want to delete this draft.'
                : 'I confirm all invoice details and taxes are accurate.'}
            </span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setConfirmation(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant={confirmation === 'delete' ? 'destructive' : 'default'}
              disabled={!confirmed}
              onClick={handleConfirm}
            >
              {confirmation === 'delete' ? 'Delete Draft' : 'Confirm & Issue'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
