import { useMemo, useState } from 'react'

import {
  Receipt,
  CalendarDays,
  CalendarRange,
  Save,
  Check,
  Search,
  Info,
} from 'lucide-react'

import { toast } from 'sonner'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import { useCustomerStore } from '@/stores/customerStore'
import { useJobStore } from '@/stores/jobStore'
import { usePricingStore } from '@/stores/pricingStore'
import { useFinanceStore } from '@/stores/financeStore'

import { formatCurrency, formatDate } from '@/lib/formatters'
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
import type { BillingType, InvoiceType } from '@/types/financetypes'

interface CreateInvoiceDialogProps {
  existing?: DetailedInvoice
  onClose: () => void
  onSaved: (invoice: DetailedInvoice) => void
}

const billingOptions = [
  { value: 'individual' as const, icon: Receipt },
  { value: 'daily' as const, icon: CalendarDays },
  { value: 'periodic' as const, icon: CalendarRange },
]

export default function CreateInvoiceDialog({
  existing,
  onClose,
  onSaved,
}: CreateInvoiceDialogProps) {
  const customers = useCustomerStore((state) => state.customers)
  const jobs = useJobStore((state) => state.jobs)
  const pricing = usePricingStore((state) => state.jobPricing)
  const invoices = useFinanceStore((state) => state.invoices)
  const payments = useFinanceStore((state) => state.payments)
  const allocations = useFinanceStore((state) => state.allocations)
  const createDraft = useFinanceStore((state) => state.createDraft)
  const updateDraft = useFinanceStore((state) => state.updateDraft)

  const today = getBusinessDateKey()

  const [customerSearch, setCustomerSearch] = useState('')
  const [form, setForm] = useState<CreateInvoiceInput>(() => ({
    customerId: existing?.customerId ?? '',
    jobIds: [...(existing?.jobIds ?? [])],
    invoiceType: existing?.invoiceType ?? 'non_gst',
    billingType: existing?.billingType ?? 'individual',
    periodStart: existing?.periodStart ?? today,
    periodEnd: existing?.periodEnd ?? today,
    taxRate: existing?.taxRate ?? BILLING_CONFIG.defaultTaxRate,
    notes: existing?.notes ?? '',
  }))
  const [error, setError] = useState('')

  const activeCustomers = useMemo(
    () => customers.filter((c) => c.isActive),
    [customers],
  )

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase()
    if (!q) return activeCustomers
    return activeCustomers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.gstin?.toLowerCase().includes(q) ?? false),
    )
  }, [activeCustomers, customerSearch])

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === form.customerId),
    [customers, form.customerId],
  )

  const eligibleJobs = useMemo(() => {
    if (!form.customerId) return []
    return getEligibleBillingJobs(
      jobs,
      pricing,
      invoices,
      form.customerId,
      existing?.id,
    )
  }, [jobs, pricing, invoices, form.customerId, form.billingType, form.periodStart, form.periodEnd, existing?.id])

  const pricingMap = useMemo(
    () => new Map(pricing.map((p) => [p.jobId, p])),
    [pricing],
  )

  const selectedLines = useMemo<InvoiceLine[]>(() => {
    return form.jobIds
      .map((jobId) => {
        const job = jobs.find((j) => j.id === jobId)
        const jobPrice = pricingMap.get(jobId)
        if (!job || !jobPrice) return null
        const additionalAmount = (jobPrice.additionalCharges ?? []).reduce(
          (s, c) => s + (Number.isFinite(c.amount) ? c.amount : 0),
          0,
        )
        return {
          jobId: job.id,
          jobNumber: job.jobNumber,
          description: job.title,
          productName: job.productId,
          quantity: job.quantity,
          baseAmount: Number.isFinite(jobPrice.baseAmount) ? jobPrice.baseAmount : 0,
          additionalAmount,
          discountAmount: Number.isFinite(jobPrice.discountAmount) ? jobPrice.discountAmount : 0,
          amount: Number.isFinite(jobPrice.finalAmount) ? jobPrice.finalAmount : 0,
        }
      })
      .filter((line): line is InvoiceLine => line !== null)
  }, [form.jobIds, jobs, pricingMap])

  const totals = useMemo(() => {
    try {
      return calculateInvoiceTotals(
        selectedLines,
        form.invoiceType === 'gst' ? form.taxRate : 0,
      )
    } catch {
      return { subtotal: 0, taxAmount: 0, totalAmount: 0 }
    }
  }, [selectedLines, form.invoiceType, form.taxRate])

  const basePrintingTotal = useMemo(
    () => selectedLines.reduce((sum, l) => sum + l.baseAmount, 0),
    [selectedLines],
  )
  const additionalTotal = useMemo(
    () => selectedLines.reduce((sum, l) => sum + l.additionalAmount, 0),
    [selectedLines],
  )
  const discountTotal = useMemo(
    () => selectedLines.reduce((sum, l) => sum + l.discountAmount, 0),
    [selectedLines],
  )

  // Periodic billing stats for selected customer
  const periodicStats = useMemo(() => {
    if (!form.customerId) return null
    const custInvoices = invoices
      .filter((inv) => inv.customerId === form.customerId && inv.status === 'issued')
      .sort((a, b) => new Date(b.issuedAt ?? b.createdAt).getTime() - new Date(a.issuedAt ?? a.createdAt).getTime())
    const custPayments = payments
      .filter((p) => p.customerId === form.customerId)
      .sort((a, b) => new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime())

    const totalBilled = custInvoices.reduce((s, inv) => s + inv.totalAmount, 0)
    const totalPaid = custPayments.reduce((s, p) => s + p.amount, 0)
    const allocatedToInvoices = custInvoices.reduce((sum, inv) => {
      const alloc = allocations
        .filter((a) => a.invoiceId === inv.id)
        .reduce((s, a) => s + a.amount, 0)
      return sum + alloc
    }, 0)

    return {
      lastBilledDate: custInvoices[0]?.periodEnd ?? custInvoices[0]?.issuedAt ?? null,
      lastPaymentDate: custPayments[0]?.receivedAt ?? null,
      totalPaid,
      outstanding: Math.max(0, totalBilled - allocatedToInvoices),
    }
  }, [form.customerId, invoices, payments, allocations])

  // Dynamic 4-stage stepper
  const stepperIndex = !form.customerId
    ? 0
    : form.jobIds.length === 0
      ? 2
      : 3

  const steps = ['Customer', 'Billing Method', 'Select Jobs', 'Review']

  function handleCustomerChange(customerId: string) {
    const cust = customers.find((c) => c.id === customerId)
    setForm((current) => ({
      ...current,
      customerId,
      jobIds: [],
      invoiceType: cust?.gstin ? 'gst' : 'non_gst',
      billingType:
        current.billingType === 'periodic' && !cust?.periodicBilling
          ? 'individual'
          : current.billingType,
    }))
    setError('')
  }

  function handleBillingTypeChange(billingType: BillingType) {
    setForm((current) => ({
      ...current,
      billingType,
      jobIds: [],
    }))
    setError('')
  }

  function toggleJob(jobId: string) {
    setForm((current) => {
      if (current.billingType === 'individual') {
        return { ...current, jobIds: [jobId] }
      }
      const exists = current.jobIds.includes(jobId)
      if (exists) {
        return { ...current, jobIds: current.jobIds.filter((id) => id !== jobId) }
      }
      if (current.jobIds.length >= BILLING_CONFIG.maxJobsPerInvoice) {
        toast.warning(`Maximum ${BILLING_CONFIG.maxJobsPerInvoice} jobs per invoice.`)
        return current
      }
      return { ...current, jobIds: [...current.jobIds, jobId] }
    })
    setError('')
  }

  function selectAllJobs() {
    const capped = eligibleJobs.slice(0, BILLING_CONFIG.maxJobsPerInvoice).map((j) => j.id)
    setForm((current) => ({ ...current, jobIds: capped }))
    setError('')
  }

  function clearSelection() {
    setForm((current) => ({ ...current, jobIds: [] }))
    setError('')
  }

  function handleSubmit() {
    setError('')
    try {
      const saved = existing
        ? updateDraft(existing.id, form, {
            customer: selectedCustomer,
            jobs,
            pricing,
          })
        : createDraft(form, {
            customer: selectedCustomer,
            jobs,
            pricing,
          })
      toast.success(existing ? 'Invoice draft updated.' : 'Invoice draft created.')
      onSaved(saved)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save invoice draft.')
    }
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="flex max-h-[90dvh] w-full flex-col gap-0 overflow-hidden bg-background p-0 sm:max-w-[1140px]">
        {/* Fixed Header */}
        <DialogHeader className="shrink-0 border-b bg-card px-6 py-4">
          <DialogTitle className="text-xl font-semibold tracking-tight">
            {existing ? `Edit Draft ${existing.invoiceNumber}` : 'Create Invoice'}
          </DialogTitle>
          <DialogDescription className="text-xs">
            Configure customer billing, select eligible completed jobs and review tax totals.
          </DialogDescription>
        </DialogHeader>

        {/* Dynamic Horizontal Stepper */}
        <div className="shrink-0 border-b bg-card/60 px-6 py-3">
          <div className="grid grid-cols-4 gap-2">
            {steps.map((label, index) => {
              const isCompleted = index < stepperIndex
              const isCurrent = index === stepperIndex
              return (
                <div key={label} className="flex items-center gap-2">
                  <span
                    className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-medium ${
                      isCompleted
                        ? 'bg-[#267d68] text-white'
                        : isCurrent
                          ? 'bg-[#e96532] text-white'
                          : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {isCompleted ? <Check className="size-3.5" /> : index + 1}
                  </span>
                  <span
                    className={`truncate text-xs ${
                      isCurrent ? 'font-medium text-foreground' : 'text-muted-foreground'
                    }`}
                  >
                    {label}
                  </span>
                  {index < steps.length - 1 && (
                    <div
                      className={`h-px flex-1 ${
                        isCompleted ? 'bg-[#267d68]/40' : 'bg-border'
                      }`}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Scrollable 70:30 Body */}
        <div className="min-h-0 flex-1 overflow-y-auto p-6">
          <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
            <div className="space-y-5">
              {error && (
                <div className="rounded-xl border border-error/30 bg-error-background px-4 py-3 text-xs text-error">
                  {error}
                </div>
              )}

              {/* 1. Customer Selection */}
              <section className="rounded-xl border bg-card p-5 space-y-4">
                <h3 className="text-sm font-medium">Customer</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="relative">
                    <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      placeholder="Filter customers by name, phone or GSTIN..."
                      className="h-9 pl-8 text-xs"
                    />
                  </div>
                  <Select value={form.customerId} onValueChange={handleCustomerChange} disabled={Boolean(existing)}>
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue placeholder="Select customer" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredCustomers.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedCustomer && (
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 rounded-lg border bg-muted/20 px-4 py-2.5 text-xs">
                    <span>
                      <span className="text-muted-foreground">Type: </span>
                      <span className="font-medium capitalize">{selectedCustomer.type.replace('_', ' ')}</span>
                    </span>
                    <span>
                      <span className="text-muted-foreground">GSTIN: </span>
                      <span className="font-mono font-medium">{selectedCustomer.gstin || 'Not registered'}</span>
                    </span>
                    <span>
                      <span className="text-muted-foreground">Periodic billing: </span>
                      <span className="font-medium">
                        {selectedCustomer.periodicBilling ? 'Eligible' : 'Not enabled'}
                      </span>
                    </span>
                  </div>
                )}
              </section>

              {/* 2. Billing Method */}
              <section className="rounded-xl border bg-card p-5 space-y-4">
                <h3 className="text-sm font-medium">Billing Method</h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  {billingOptions.map(({ value, icon: Icon }) => {
                    const disabled =
                      value === 'periodic' && Boolean(selectedCustomer && !selectedCustomer.periodicBilling)
                    const active = form.billingType === value
                    return (
                      <button
                        key={value}
                        type="button"
                        disabled={disabled}
                        onClick={() => handleBillingTypeChange(value)}
                        className={`flex flex-col items-start rounded-lg border p-3.5 text-left transition-colors ${
                          active
                            ? 'border-[#e96532] bg-[#fce9df]/30'
                            : 'bg-card hover:bg-muted/40'
                        } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
                      >
                        <Icon className={`size-4 ${active ? 'text-[#e96532]' : 'text-muted-foreground'}`} />
                        <p className="mt-2 text-xs font-medium">{BILLING_TYPE_LABELS[value]}</p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {BILLING_TYPE_DESCRIPTIONS[value]}
                        </p>
                      </button>
                    )
                  })}
                </div>

                {(form.billingType === 'daily' || form.billingType === 'periodic') && (
                  <div className="grid gap-3 border-t pt-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">
                        {form.billingType === 'daily' ? 'Billing date' : 'Period start'}
                      </Label>
                      <Input
                        type="date"
                        value={form.periodStart}
                        onChange={(e) => setForm((c) => ({ ...c, periodStart: e.target.value, jobIds: [] }))}
                        className="h-9 text-xs"
                      />
                    </div>
                    {form.billingType === 'periodic' && (
                      <div className="space-y-1.5">
                        <Label className="text-xs text-muted-foreground">Period end</Label>
                        <Input
                          type="date"
                          value={form.periodEnd}
                          onChange={(e) => setForm((c) => ({ ...c, periodEnd: e.target.value, jobIds: [] }))}
                          className="h-9 text-xs"
                        />
                      </div>
                    )}
                  </div>
                )}

                {form.billingType === 'periodic' && periodicStats && (
                  <div className="rounded-lg border bg-muted/20 p-3.5 space-y-2.5">
                    <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                      <div>
                        <p className="text-muted-foreground">Last billed</p>
                        <p className="mt-0.5 font-medium tabular-nums">
                          {periodicStats.lastBilledDate ? formatDate(periodicStats.lastBilledDate) : '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Last payment</p>
                        <p className="mt-0.5 font-medium tabular-nums">
                          {periodicStats.lastPaymentDate ? formatDate(periodicStats.lastPaymentDate) : '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Paid till date</p>
                        <p className="mt-0.5 font-medium text-[#267d68] tabular-nums">
                          {formatCurrency(periodicStats.totalPaid)}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Outstanding</p>
                        <p className="mt-0.5 font-medium text-[#e96532] tabular-nums">
                          {formatCurrency(periodicStats.outstanding)}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {periodicStats.lastBilledDate && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 text-[11px]"
                          onClick={() =>
                            setForm((c) => ({
                              ...c,
                              periodStart: periodicStats.lastBilledDate!.slice(0, 10),
                              jobIds: [],
                            }))
                          }
                        >
                          Start from last billed date
                        </Button>
                      )}
                      {periodicStats.lastPaymentDate && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 text-[11px]"
                          onClick={() =>
                            setForm((c) => ({
                              ...c,
                              periodStart: periodicStats.lastPaymentDate!.slice(0, 10),
                              jobIds: [],
                            }))
                          }
                        >
                          Start from last payment date
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </section>

              {/* 3. Job Selection Table */}
              <section className="overflow-hidden rounded-xl border bg-card">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/20 px-5 py-3">
                  <div>
                    <h3 className="text-sm font-medium">Select Jobs</h3>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {form.jobIds.length} selected · {eligibleJobs.length} eligible
                    </p>
                  </div>
                  {form.billingType !== 'individual' && eligibleJobs.length > 0 && (
                    <div className="flex items-center gap-2">
                      <Button type="button" variant="outline" size="sm" className="h-7 text-xs" onClick={selectAllJobs}>
                        Select All
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs"
                        disabled={form.jobIds.length === 0}
                        onClick={clearSelection}
                      >
                        Clear Selection
                      </Button>
                    </div>
                  )}
                </div>

                {eligibleJobs.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        <TableHead className="w-10" />
                        <TableHead className="font-medium">Job No.</TableHead>
                        <TableHead className="font-medium">Description</TableHead>
                        <TableHead className="font-medium">Completed</TableHead>
                        <TableHead className="text-right font-medium">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {eligibleJobs.map((job) => {
                        const checked = form.jobIds.includes(job.id)
                        const jobPrice = pricingMap.get(job.id)
                        return (
                          <TableRow
                            key={job.id}
                            className="cursor-pointer hover:bg-muted/30"
                            onClick={() => toggleJob(job.id)}
                          >
                            <TableCell onClick={(e) => e.stopPropagation()}>
                              {form.billingType === 'individual' ? (
                                <input
                                  type="radio"
                                  name="selected-job"
                                  checked={checked}
                                  onChange={() => toggleJob(job.id)}
                                  className="size-4 accent-[#e96532]"
                                />
                              ) : (
                                <Checkbox
                                  checked={checked}
                                  onCheckedChange={() => toggleJob(job.id)}
                                />
                              )}
                            </TableCell>
                            <TableCell className="font-mono text-xs font-medium text-primary">
                              {job.jobNumber}
                            </TableCell>
                            <TableCell className="text-[13px]">{job.title}</TableCell>
                            <TableCell className="text-xs text-muted-foreground tabular-nums">
                              {formatDate(job.completedAt ?? job.updatedAt)}
                            </TableCell>
                            <TableCell className="text-right text-[13px] font-medium tabular-nums">
                              {jobPrice ? formatCurrency(jobPrice.finalAmount) : '—'}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                ) : (
                  <p className="p-6 text-center text-xs text-muted-foreground">
                    {form.customerId
                      ? 'No eligible completed & priced jobs found for this selection.'
                      : 'Select a customer to view eligible jobs.'}
                  </p>
                )}
              </section>

              {/* 4. Tax & Notes */}
              <section className="rounded-xl border bg-card p-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Invoice type</Label>
                    <Select
                      value={form.invoiceType}
                      onValueChange={(v) => setForm((c) => ({ ...c, invoiceType: v as InvoiceType }))}
                    >
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gst">GST Invoice</SelectItem>
                        <SelectItem value="non_gst">Non-GST Invoice</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {form.invoiceType === 'gst' && (
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">GST rate (%)</Label>
                      <Input
                        type="number"
                        min={0}
                        max={28}
                        value={form.taxRate}
                        onChange={(e) => setForm((c) => ({ ...c, taxRate: Number(e.target.value) }))}
                        className="h-9 text-xs tabular-nums"
                      />
                    </div>
                  )}
                </div>

                {form.invoiceType === 'gst' && (
                  <div className="flex items-center gap-2 rounded-lg border bg-muted/20 px-3 py-2 text-[11px] text-muted-foreground">
                    <Info className="size-3.5 shrink-0" />
                    <span>GST demonstration mode — statutory HSN/SAC fields pending client confirmation.</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Notes (optional)</Label>
                  <Textarea
                    rows={2}
                    value={form.notes ?? ''}
                    onChange={(e) => setForm((c) => ({ ...c, notes: e.target.value }))}
                    placeholder="Payment terms or delivery notes..."
                    className="text-xs"
                  />
                </div>
              </section>
            </div>

            {/* Sticky Neutral Summary Panel */}
            <aside className="rounded-xl border bg-card p-5 lg:sticky lg:top-0">
              <h3 className="text-sm font-medium">Invoice Summary</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {selectedLines.length} {selectedLines.length === 1 ? 'job' : 'jobs'} selected
              </p>

              <div className="mt-4 space-y-2.5 border-t pt-4 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Base printing</span>
                  <span className="tabular-nums">{formatCurrency(basePrintingTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Additional charges</span>
                  <span className="tabular-nums">{formatCurrency(additionalTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Discount</span>
                  <span className="tabular-nums">-{formatCurrency(discountTotal)}</span>
                </div>
                <div className="flex justify-between border-t pt-2.5">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium tabular-nums">{formatCurrency(totals.subtotal)}</span>
                </div>
                {form.invoiceType === 'gst' && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">GST ({form.taxRate}%)</span>
                    <span className="tabular-nums">{formatCurrency(totals.taxAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t pt-3 text-base font-medium">
                  <span>Final Amount</span>
                  <span className="text-[#e96532] tabular-nums">{formatCurrency(totals.totalAmount)}</span>
                </div>
              </div>
            </aside>
          </div>
        </div>

        {/* Sticky Footer */}
        <footer className="flex shrink-0 items-center justify-end gap-2 border-t bg-card px-6 py-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit} disabled={!form.customerId || form.jobIds.length === 0}>
            <Save className="size-4" />
            {existing ? 'Update Draft' : 'Save Invoice Draft'}
          </Button>
        </footer>
      </DialogContent>
    </Dialog>
  )
}
