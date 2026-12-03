import {
  useMemo,
  useState,
} from 'react'

import {
  Receipt,
  CalendarDays,
  CalendarRange,
  Save,
  Calculator,
  Info,
} from 'lucide-react'

import { toast } from 'sonner'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { useCustomerStore } from '@/stores/customerStore'
import { useJobStore } from '@/stores/jobStore'
import { usePricingStore } from '@/stores/pricingStore'
import { useFinanceStore } from '@/stores/financeStore'

import {
  formatCurrency,
  formatDate,
} from '@/lib/formatters'

import { getBusinessDateKey } from '@/lib/businessDates'

import {
  calculateInvoiceTotals,
  getEligibleBillingJobs,
} from '../utils/billingCalculator'

import {
  BILLING_CONFIG,
  BILLING_TYPE_LABELS,
  BILLING_TYPE_DESCRIPTIONS,
} from '../config/billing'

import type {
  CreateInvoiceInput,
  DetailedInvoice,
  InvoiceLine,
} from '../types/billingtypes'

import type {
  BillingType,
  InvoiceType,
} from '@/types/financetypes'

interface CreateInvoiceDialogProps {
  existing?: DetailedInvoice
  onClose: () => void
  onSaved: (invoice: DetailedInvoice) => void
}

const billingOptions = [
  {
    value: 'individual' as const,
    icon: Receipt,
  },
  {
    value: 'daily' as const,
    icon: CalendarDays,
  },
  {
    value: 'periodic' as const,
    icon: CalendarRange,
  },
]

export default function CreateInvoiceDialog({
  existing,
  onClose,
  onSaved,
}: CreateInvoiceDialogProps) {
  const customers = useCustomerStore(
    (state) => state.customers,
  )

  const jobs = useJobStore(
    (state) => state.jobs,
  )

  const pricing = usePricingStore(
    (state) => state.jobPricing,
  )

  const invoices = useFinanceStore(
    (state) => state.invoices,
  )

  const createDraft = useFinanceStore(
    (state) => state.createDraft,
  )

  const updateDraft = useFinanceStore(
    (state) => state.updateDraft,
  )

  const today = getBusinessDateKey()

  const [form, setForm] =
    useState<CreateInvoiceInput>(() => ({
      customerId: existing?.customerId ?? '',

      jobIds: [...(existing?.jobIds ?? [])],

      invoiceType:
        existing?.invoiceType ?? 'non_gst',

      billingType:
        existing?.billingType ?? 'individual',

      periodStart:
        existing?.periodStart ?? today,

      periodEnd:
        existing?.periodEnd ?? today,

      taxRate: existing?.taxRate ?? 0,

      notes: existing?.notes ?? '',
    }))

  const [error, setError] = useState('')

  const customer = customers.find(
    (item) => item.id === form.customerId,
  )

  const activeCustomers = customers.filter(
    (item) => item.isActive,
  )

  const pricingMap = useMemo(
    () =>
      new Map(
        pricing.map(
          (item) =>
            [item.jobId, item] as const,
        ),
      ),
    [pricing],
  )

  const eligibleJobs = useMemo(
    () =>
      getEligibleBillingJobs(
        jobs,
        pricing,
        invoices,
        form.customerId,

        form.billingType === 'individual'
          ? undefined
          : form.periodStart,

        form.billingType === 'individual'
          ? undefined
          : form.periodEnd,

        existing?.id,
      ),
    [
      jobs,
      pricing,
      invoices,
      form.customerId,
      form.billingType,
      form.periodStart,
      form.periodEnd,
      existing?.id,
    ],
  )

  const selectedJobs = eligibleJobs.filter(
    (job) => form.jobIds.includes(job.id),
  )

  const preview = useMemo(() => {
    try {
      const lines: InvoiceLine[] =
        selectedJobs.map((job) => {
          const price = pricingMap.get(job.id)!

          return {
            jobId: job.id,
            jobNumber: job.jobNumber,
            description: job.title,
            productName: '',
            quantity: job.quantity,

            baseAmount: price.baseAmount,
            additionalAmount:
              price.additionalAmount,

            discountAmount:
              price.discountAmount,

            amount: price.finalAmount,
          }
        })

      return {
        totals: calculateInvoiceTotals(
          lines,
          form.taxRate,
        ),
        error: '',
      }
    } catch (err) {
      return {
        totals: null,
        error:
          err instanceof Error
            ? err.message
            : 'Invalid invoice amounts.',
      }
    }
  }, [
    selectedJobs,
    pricingMap,
    form.taxRate,
  ])

  const lastIssuedInvoice = invoices
    .filter(
      (invoice) =>
        invoice.customerId === form.customerId &&
        invoice.status === 'issued',
    )
    .sort(
      (a, b) =>
        b.periodEnd.localeCompare(a.periodEnd),
    )[0]

  const payments = useFinanceStore((state) => state.payments)
  const customerPayments = payments.filter((payment) => payment.customerId === form.customerId)
  const totalPaid = customerPayments.reduce((total, payment) => total + payment.amount, 0)
  const lastPayment = [...customerPayments].sort((a, b) => b.receivedAt.localeCompare(a.receivedAt))[0]
  const issuedCustomerInvoices = invoices.filter((invoice) => invoice.customerId === form.customerId && invoice.status === 'issued')
  const totalBilled = issuedCustomerInvoices.reduce((total, invoice) => total + invoice.totalAmount, 0)
  const outstandingBalance = Math.max(0, totalBilled - totalPaid)

  function updateField<
    K extends keyof CreateInvoiceInput,
  >(
    key: K,
    value: CreateInvoiceInput[K],
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }))

    setError('')
  }

  function selectCustomer(customerId: string) {
    const selected = customers.find(
      (item) => item.id === customerId,
    )

    setForm((current) => ({
      ...current,
      customerId,
      jobIds: [],

      billingType:
        current.billingType === 'periodic' &&
        !(
          selected?.type === 'regular' &&
          selected.periodicBilling
        )
          ? 'individual'
          : current.billingType,
    }))

    setError('')
  }

  function selectBillingType(
    billingType: BillingType,
  ) {
    setForm((current) => ({
      ...current,
      billingType,
      jobIds: [],

      periodEnd:
        billingType === 'daily'
          ? current.periodStart
          : current.periodEnd,
    }))

    setError('')
  }

  function selectInvoiceType(
    invoiceType: InvoiceType,
  ) {
    setForm((current) => ({
      ...current,
      invoiceType,

      taxRate:
        invoiceType === 'gst'
          ? BILLING_CONFIG.defaultTaxRate
          : 0,
    }))

    setError('')
  }

  function toggleJob(jobId: string) {
    setForm((current) => {
      const selected =
        current.jobIds.includes(jobId)

      if (current.billingType === 'individual') {
        return {
          ...current,
          jobIds: selected ? [] : [jobId],
        }
      }

      return {
        ...current,

        jobIds: selected
          ? current.jobIds.filter(
              (id) => id !== jobId,
            )
          : [...current.jobIds, jobId],
      }
    })

    setError('')
  }

  function selectAllJobs() {
    if (form.billingType === 'individual') {
      return
    }

    updateField(
      'jobIds',

      selectedJobs.length === eligibleJobs.length
        ? []
        : eligibleJobs
            .slice(
              0,
              BILLING_CONFIG.maxJobsPerInvoice,
            )
            .map((job) => job.id),
    )
  }

  function usePreviousBillingDate() {
    if (!lastIssuedInvoice) return

    // Keep the previous closing date inclusive so
    // jobs completed later on that date are not missed.
    // Already billed jobs are automatically excluded.

    setForm((current) => ({
      ...current,
      periodStart: lastIssuedInvoice.periodEnd,
      periodEnd: today,
      jobIds: [],
    }))

    setError('')
  }

  function useLastPaymentDate() {
    if (!lastPayment) return
    const paymentDate = getBusinessDateKey(new Date(lastPayment.receivedAt))
    setForm((current) => ({ ...current, periodStart: paymentDate, periodEnd: today, jobIds: [] }))
    setError('')
  }

  function handleSave() {
    try {
      if (!customer) {
        throw new Error('Select a customer.')
      }

      if (selectedJobs.length === 0) {
        throw new Error(
          'Select at least one eligible job.',
        )
      }

      if (
        selectedJobs.length !== form.jobIds.length
      ) {
        throw new Error(
          'Some selected jobs are no longer eligible.',
        )
      }

      let input = { ...form }

      if (form.billingType === 'individual') {
        const completedAt =
          selectedJobs[0].completedAt

        if (!completedAt) {
          throw new Error(
            'Job completion date is missing.',
          )
        }

        const date =
          getBusinessDateKey(completedAt)

        input = {
          ...input,
          periodStart: date,
          periodEnd: date,
        }
      }

      const context = {
        customer,
        jobs,
        pricing,
      }

      const invoice = existing
        ? updateDraft(
            existing.id,
            input,
            context,
          )
        : createDraft(input, context)

      toast.success(
        existing
          ? 'Invoice draft updated.'
          : 'Invoice draft created.',
      )

      onSaved(invoice)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save invoice.',
      )
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="flex max-h-[92dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-[1050px]">
        <DialogHeader className="shrink-0 border-b bg-card p-5 pr-12">
          <DialogTitle className="text-xl">
            {existing
              ? 'Edit invoice draft'
              : 'Create invoice'}
          </DialogTitle>

          <DialogDescription>
            Select a customer, billing method and
            completed jobs to prepare an invoice.
          </DialogDescription>
          <div className="grid grid-cols-4 gap-2 pt-3"><div className="rounded-md bg-[#e4f2ec] px-2 py-1.5 text-center text-[10px] font-semibold text-[#267d68]">01 Customer</div><div className="rounded-md bg-muted px-2 py-1.5 text-center text-[10px] font-medium text-muted-foreground">02 Billing</div><div className="rounded-md bg-muted px-2 py-1.5 text-center text-[10px] font-medium text-muted-foreground">03 Jobs</div><div className="rounded-md bg-muted px-2 py-1.5 text-center text-[10px] font-medium text-muted-foreground">04 Review</div></div>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          <div className="grid items-start gap-5 lg:grid-cols-[1fr_300px]">
            <div className="space-y-5">
              <section className="space-y-4 rounded-xl border bg-card p-4 shadow-sm">
                <h3 className="font-semibold">
                  01. Select customer
                </h3>

                <Select
                  value={form.customerId}
                  onValueChange={selectCustomer}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose customer" />
                  </SelectTrigger>

                  <SelectContent>
                    {activeCustomers.map(
                      (item) => (
                        <SelectItem
                          key={item.id}
                          value={item.id}
                        >
                          {item.name}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>

                {customer && (
                  <div className="space-y-2 rounded-lg bg-muted/40 p-4 text-sm">
                    <p className="font-semibold">
                      {customer.name}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {customer.address}
                    </p>

                    <p className="text-xs">
                      GSTIN: {customer.gstin || 'Not provided'}
                    </p>

                    <p className="text-xs capitalize">
                      Customer type:{' '}
                      {customer.type.replaceAll('_', ' ')}
                    </p>

                    <p className="text-xs">
                      Periodic billing:{' '}
                      {customer.periodicBilling
                        ? 'Enabled'
                        : 'Disabled'}
                    </p>

                    <p className="border-t pt-2 text-xs">
                      Payments received till date:{' '}
                      <strong className="text-[#267d68]">
                        {formatCurrency(totalPaid)}
                      </strong>
                    </p>
                  </div>
                )}
              </section>

              <section className="space-y-4 rounded-xl border bg-card p-4 shadow-sm">
                <h3 className="font-semibold">
                  02. Billing method
                </h3>

                <div className="grid gap-3 sm:grid-cols-3">
                  {billingOptions.map((option) => {
                    const disabled =
                      option.value === 'periodic' &&
                      !(
                        customer?.type === 'regular' &&
                        customer.periodicBilling
                      )

                    return (
                      <button
                        key={option.value}
                        type="button"
                        disabled={disabled}
                        aria-pressed={
                          form.billingType ===
                          option.value
                        }
                        onClick={() =>
                          selectBillingType(
                            option.value,
                          )
                        }
                        className={`rounded-lg border p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                          form.billingType ===
                          option.value
                            ? 'border-primary bg-primary/5'
                            : 'hover:border-primary/50'
                        }`}
                      >
                        <option.icon className="size-5 text-primary" />

                        <p className="mt-3 text-xs font-semibold">
                          {
                            BILLING_TYPE_LABELS[
                              option.value
                            ]
                          }
                        </p>

                        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                          {
                            BILLING_TYPE_DESCRIPTIONS[
                              option.value
                            ]
                          }
                        </p>
                      </button>
                    )
                  })}
                </div>

                {form.billingType !== 'individual' && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="period-start">
                        {form.billingType === 'daily'
                          ? 'Billing date'
                          : 'Period start'}
                      </Label>

                      <Input
                        id="period-start"
                        type="date"
                        max={today}
                        value={form.periodStart}
                        onChange={(event) => {
                          const value =
                            event.target.value

                          setForm((current) => ({
                            ...current,

                            periodStart: value,

                            periodEnd:
                              current.billingType ===
                              'daily'
                                ? value
                                : current.periodEnd,

                            jobIds: [],
                          }))

                          setError('')
                        }}
                      />
                    </div>

                    {form.billingType === 'periodic' && (
                      <div className="space-y-2">
                        <Label htmlFor="period-end">
                          Period end
                        </Label>

                        <Input
                          id="period-end"
                          type="date"
                          min={form.periodStart}
                          max={today}
                          value={form.periodEnd}
                          onChange={(event) => {
                            setForm((current) => ({
                              ...current,
                              periodEnd:
                                event.target.value,
                              jobIds: [],
                            }))

                            setError('')
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}

                {form.billingType === 'periodic' &&
                  lastIssuedInvoice && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted/50 p-3">
                      <div>
                        <p className="text-xs font-medium">
                          Last billed through
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {formatDate(
                            lastIssuedInvoice.periodEnd,
                          )}
                        </p>
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={
                          usePreviousBillingDate
                        }
                      >
                        Use previous closing date
                      </Button>
                    </div>
                  )}

                {form.billingType === 'periodic' && customer && (
                  <div className="space-y-3 rounded-lg border border-[#cfe2d8] bg-[#e4f2ec]/45 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div><p className="text-xs font-semibold text-[#267d68]">Periodic billing position</p><p className="mt-1 text-[11px] text-muted-foreground">Use the latest payment as the next billing boundary.</p></div>
                      {lastPayment && <Button type="button" variant="outline" size="sm" onClick={useLastPaymentDate}>Use last payment date</Button>}
                    </div>
                    <div className="grid grid-cols-2 gap-3 border-t border-[#cfe2d8] pt-3 sm:grid-cols-4">
                      <div><p className="text-[10px] text-muted-foreground">Last payment</p><p className="mt-1 text-xs font-medium">{lastPayment ? formatDate(lastPayment.receivedAt) : 'Not recorded'}</p></div>
                      <div><p className="text-[10px] text-muted-foreground">Paid till date</p><p className="mt-1 text-xs font-medium">{lastPayment ? formatDate(lastPayment.receivedAt) : 'Not recorded'}</p></div>
                      <div><p className="text-[10px] text-muted-foreground">Outstanding</p><p className="mt-1 text-xs font-semibold text-[#b74a20]">{formatCurrency(outstandingBalance)}</p></div>
                      <div><p className="text-[10px] text-muted-foreground">Next period</p><p className="mt-1 text-xs font-medium">{formatDate(form.periodStart)} – {formatDate(form.periodEnd)}</p></div>
                    </div>
                  </div>
                )}
              </section>

              <section className="space-y-4 rounded-xl border bg-card p-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-semibold">
                    03. Select jobs
                  </h3>

                  {form.billingType !== 'individual' &&
                    eligibleJobs.length > 0 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={selectAllJobs}
                      >
                        {selectedJobs.length ===
                        eligibleJobs.length
                          ? 'Clear selection'
                          : 'Select all'}
                      </Button>
                    )}
                </div>

                <p className="text-xs text-muted-foreground">
                  Only completed or delivered jobs with
                  saved pricing and no existing active
                  invoice are available.
                </p>

                <div className="max-h-80 space-y-2 overflow-y-auto">
                  {eligibleJobs.length === 0 ? (
                    <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                      {customer
                        ? 'No eligible jobs in this billing period.'
                        : 'Select a customer first.'}
                    </div>
                  ) : (
                    eligibleJobs.map((job) => (
                      <label
                        key={job.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${
                          form.jobIds.includes(job.id)
                            ? 'border-primary bg-primary/5'
                            : ''
                        }`}
                      >
                        <Checkbox
                          checked={
                            form.jobIds.includes(job.id)
                          }
                          onCheckedChange={() =>
                            toggleJob(job.id)
                          }
                          className="mt-1"
                        />

                        <div className="min-w-0 flex-1">
                          <p className="font-mono text-xs font-semibold text-primary">
                            {job.jobNumber}
                          </p>

                          <p className="mt-1 text-sm font-medium">
                            {job.title}
                          </p>

                          <p className="mt-1 text-xs text-muted-foreground">
                            Completed{' '}
                            {formatDate(
                              job.completedAt!,
                            )}
                          </p>
                        </div>

                        <p className="text-sm font-semibold tabular-nums">
                          {formatCurrency(
                            pricingMap.get(job.id)
                              ?.finalAmount ?? 0,
                          )}
                        </p>
                      </label>
                    ))
                  )}
                </div>
              </section>

              <section className="space-y-4 rounded-xl border bg-card p-4 shadow-sm">
                <h3 className="font-semibold">
                  04. Invoice and tax details
                </h3>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Invoice type</Label>

                    <Select
                      value={form.invoiceType}
                      onValueChange={(value) =>
                        selectInvoiceType(
                          value as InvoiceType,
                        )
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>

                      <SelectContent>
                        <SelectItem value="non_gst">
                          Non-GST invoice
                        </SelectItem>

                        <SelectItem value="gst">
                          GST invoice
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {form.invoiceType === 'gst' && (
                    <div className="space-y-2">
                      <Label>GST rate</Label>

                      <Select
                        value={String(form.taxRate)}
                        onValueChange={(value) =>
                          updateField(
                            'taxRate',
                            Number(value),
                          )
                        }
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>

                        <SelectContent>
                          {BILLING_CONFIG.availableTaxRates.map(
                            (rate) => (
                              <SelectItem
                                key={rate}
                                value={String(rate)}
                              >
                                {rate}%
                              </SelectItem>
                            ),
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="invoice-notes">
                    Invoice notes
                  </Label>

                  <Textarea
                    id="invoice-notes"
                    rows={3}
                    maxLength={
                      BILLING_CONFIG.maxNotesLength
                    }
                    value={form.notes ?? ''}
                    placeholder="Optional billing notes..."
                    onChange={(event) =>
                      updateField(
                        'notes',
                        event.target.value,
                      )
                    }
                  />
                </div>
              </section>
            </div>

            <aside className="space-y-4 lg:sticky lg:top-0">
              <section className="overflow-hidden rounded-xl border">
                <div className="bg-[#18211f] p-5 text-white">
                  <div className="flex items-center gap-2">
                    <Calculator className="size-4 text-[#f5a482]" />

                    <h3 className="text-sm font-semibold">
                      Invoice summary
                    </h3>
                  </div>

                  <p className="mt-5 text-xs text-white/60">
                    Invoice total
                  </p>

                  <p className="mt-2 text-3xl font-bold tabular-nums">
                    {formatCurrency(
                      preview.totals?.totalAmount ?? 0,
                    )}
                  </p>

                  <p className="mt-2 text-xs text-white/50">
                    {selectedJobs.length} selected jobs
                  </p>
                </div>

                <div className="space-y-4 bg-card p-5">
                  {[
                    [
                      'Base printing',
                      preview.totals?.baseAmount ?? 0,
                    ],
                    [
                      'Additional charges',
                      preview.totals?.additionalAmount ?? 0,
                    ],
                    [
                      'Discount',
                      -(preview.totals?.discountAmount ?? 0),
                    ],
                    [
                      'Subtotal',
                      preview.totals?.subtotal ?? 0,
                    ],
                    [
                      `GST (${form.taxRate}%)`,
                      preview.totals?.taxAmount ?? 0,
                    ],
                  ].map(([label, amount]) => (
                    <div
                      key={label}
                      className="flex justify-between gap-3 text-xs"
                    >
                      <span className="text-muted-foreground">
                        {label}
                      </span>

                      <span className="font-medium">
                        {formatCurrency(
                          Number(amount),
                        )}
                      </span>
                    </div>
                  ))}

                  <div className="flex justify-between border-t pt-4 text-sm font-bold">
                    <span>Total</span>

                    <span>
                      {formatCurrency(
                        preview.totals?.totalAmount ?? 0,
                      )}
                    </span>
                  </div>
                </div>
              </section>

              <div className="flex items-start gap-2 rounded-lg border bg-muted/30 p-3">
                <Info className="mt-0.5 size-4 shrink-0 text-primary" />

                <p className="text-xs leading-relaxed text-muted-foreground">
                  Saving a draft reserves its selected jobs.
                  An invoice number is assigned only when
                  the invoice is issued.
                </p>
              </div>

              {preview.error && (
                <p className="text-xs text-destructive">
                  {preview.error}
                </p>
              )}

              {form.invoiceType === 'gst' && (
                <p className="text-xs leading-relaxed text-[#b45309]">
                  GST rates and invoice format are
                  demonstration values pending client
                  confirmation.
                </p>
              )}
            </aside>
          </div>
        </div>

        <DialogFooter className="shrink-0 border-t p-4">
          <div className="w-full space-y-3">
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
                onClick={onClose}
              >
                Cancel
              </Button>

              <Button
                disabled={
                  !customer ||
                  selectedJobs.length === 0 ||
                  !preview.totals
                }
                onClick={handleSave}
              >
                <Save className="size-4" />

                {existing
                  ? 'Update draft'
                  : 'Save invoice draft'}
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
