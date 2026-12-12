import { useMemo, useState } from 'react'

import {
  Plus,
  Trash2,
  Save,
  LockKeyhole,
  Tags,
  RotateCcw,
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { useFinanceStore } from '@/stores/financeStore'
import { usePricingStore } from '@/stores/pricingStore'
import { catalogueService } from '@/services/mock/catalogueservice'
import { formatCurrency } from '@/lib/formatters'

import {
  calculateJobPricing,
  getBillableQuantity,
  sumMoney,
} from '../utils/pricingCalculator'
import { getPricingDefaults } from '../utils/pricingDefaults'
import {
  MAX_ADDITIONAL_CHARGES,
  MAX_RATE,
  PRICING_UNIT_LABELS,
} from '../config/pricing'

import type { Job } from '@/types/jobtypes'
import type { JobPricingInput, PricingUnit } from '../types/pricingtypes'

import PricingSummary from './PricingSummary'

interface JobPricingSheetProps {
  job: Job
  onClose: () => void
}

export default function JobPricingSheet({
  job,
  onClose,
}: JobPricingSheetProps) {
  const productRates = usePricingStore((state) => state.productRates)
  const finishingRates = usePricingStore((state) => state.finishingRates)
  const existing = usePricingStore((state) =>
    state.jobPricing.find((item) => item.jobId === job.id),
  )
  const saveJobPricing = usePricingStore((state) => state.saveJobPricing)

  const product = catalogueService.getProductById(job.productId)
  const customer = catalogueService.getCustomerById(job.customerId)

  const locked = useFinanceStore((state) =>
    state.invoices.some(
      (invoice) =>
        invoice.status === 'issued' &&
        invoice.jobIds.includes(job.id),
    ),
  )

  const [form, setForm] = useState<JobPricingInput>(() =>
    getPricingDefaults(job, productRates, finishingRates, existing),
  )
  const [error, setError] = useState('')

  const preview = useMemo(() => {
    try {
      return {
        result: calculateJobPricing(job, form),
        error: '',
      }
    } catch (err) {
      return {
        result: null,
        error: err instanceof Error ? err.message : 'Invalid pricing details.',
      }
    }
  }, [job, form])

  function updateField<K extends keyof JobPricingInput>(
    key: K,
    value: JobPricingInput[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }))
    setError('')
  }

  function updateFinishing(
    id: string,
    field: 'rate' | 'unit',
    value: number | PricingUnit,
  ) {
    setForm((current) => ({
      ...current,
      finishingRates: current.finishingRates.map((item) => {
        if (item.finishingOptionId !== id) return item
        return field === 'rate'
          ? { ...item, rate: Number(value) }
          : { ...item, unit: value as PricingUnit }
      }),
    }))
    setError('')
  }

  function addCharge() {
    if (form.additionalCharges.length >= MAX_ADDITIONAL_CHARGES) return
    updateField('additionalCharges', [
      ...form.additionalCharges,
      { id: crypto.randomUUID(), description: '', amount: 0 },
    ])
  }

  function applyDefaultRates() {
    const defaults = getPricingDefaults(job, productRates, finishingRates)
    setForm((current) => ({
      ...current,
      baseRate: defaults.baseRate,
      finishingRates: defaults.finishingRates,
    }))
    setError('')
  }

  function handleSave() {
    if (locked) return
    try {
      saveJobPricing(form)
      toast.success('Job pricing saved successfully.')
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save pricing.')
    }
  }

  const result = preview.result
  const summary =
    locked && existing
      ? {
          baseAmount: existing.baseAmount,
          finishingAmount: sumMoney(existing.finishingLines.map((line) => line.amount)),
          extraAmount: sumMoney(existing.additionalCharges.map((charge) => charge.amount)),
          discountAmount: existing.discountAmount,
          finalAmount: existing.finalAmount,
        }
      : result

  let billableQuantity = 'Unavailable'
  try {
    if (product) {
      billableQuantity = getBillableQuantity(
        job,
        product.measurementUnit,
      ).toLocaleString('en-IN', { maximumFractionDigits: 4 })
    }
  } catch {
    billableQuantity = 'Invalid dimensions'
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
        className="flex w-full flex-col gap-0 overflow-hidden bg-background p-0 sm:max-w-[1060px]"
      >
        {/* Fixed Header */}
        <SheetHeader className="shrink-0 border-b bg-card px-6 py-4 pr-12">
          <div className="flex items-center gap-2">
            <Tags className="size-4 text-primary" />
            <span className="font-mono text-xs text-muted-foreground">{job.jobNumber}</span>
          </div>
          <SheetTitle className="text-xl font-semibold tracking-tight">
            {locked ? 'Job pricing details' : existing ? 'Edit job pricing' : 'Set job pricing'}
          </SheetTitle>
          <SheetDescription className="text-xs">
            {job.title} · {customer?.name ?? 'Unknown customer'}
          </SheetDescription>
        </SheetHeader>

        {/* Horizontal Product Summary Strip */}
        <div className="shrink-0 border-b bg-muted/30 px-6 py-2.5">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-xs">
            <span>
              <span className="text-muted-foreground">Product: </span>
              <span className="font-medium text-foreground">{product?.name ?? 'Custom print'}</span>
            </span>
            <span>
              <span className="text-muted-foreground">Dimensions: </span>
              <span className="font-medium text-foreground tabular-nums">
                {job.dimensions
                  ? `${job.dimensions.width} × ${job.dimensions.height} ${job.dimensions.unit}`
                  : 'Not specified'}
              </span>
            </span>
            <span>
              <span className="text-muted-foreground">Quantity: </span>
              <span className="font-medium text-foreground tabular-nums">{job.quantity}</span>
            </span>
            <span>
              <span className="text-muted-foreground">Billable qty: </span>
              <span className="font-medium text-foreground tabular-nums">{billableQuantity}</span>
            </span>
          </div>
        </div>

        {/* Scrollable Content Area */}
        <div className="min-h-0 flex-1 overflow-y-auto p-6">
          {locked && existing ? (
            <div className="grid items-start gap-6 lg:grid-cols-[1.85fr_1fr]">
              <div className="space-y-5">
                <div className="flex items-center gap-2.5 rounded-xl border border-warning/30 bg-warning-background px-4 py-3 text-xs text-warning">
                  <LockKeyhole className="size-4 shrink-0" />
                  <span>Pricing is locked because an invoice has already been issued for this job.</span>
                </div>

                <section className="rounded-xl border bg-card p-5">
                  <h3 className="mb-3 text-sm font-semibold">Base Product Pricing</h3>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">Rate</p>
                      <p className="mt-1 font-medium tabular-nums">{formatCurrency(existing.baseLine.rate)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Billable qty</p>
                      <p className="mt-1 font-medium tabular-nums">{billableQuantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Base amount</p>
                      <p className="mt-1 font-medium tabular-nums">{formatCurrency(existing.baseAmount)}</p>
                    </div>
                  </div>
                </section>

                {existing.finishingLines.length > 0 && (
                  <section className="overflow-hidden rounded-xl border bg-card">
                    <div className="border-b bg-muted/20 px-5 py-3">
                      <h3 className="text-sm font-semibold">Finishing Charges</h3>
                    </div>
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/30">
                          <TableHead className="font-medium">Finishing</TableHead>
                          <TableHead className="text-right font-medium">Rate</TableHead>
                          <TableHead className="font-medium">Basis</TableHead>
                          <TableHead className="text-right font-medium">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {existing.finishingLines.map((line) => (
                          <TableRow key={line.id}>
                            <TableCell className="font-medium">{line.label}</TableCell>
                            <TableCell className="text-right tabular-nums">{formatCurrency(line.rate)}</TableCell>
                            <TableCell className="text-muted-foreground">{PRICING_UNIT_LABELS[line.unit]}</TableCell>
                            <TableCell className="text-right font-medium tabular-nums">{formatCurrency(line.amount)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </section>
                )}

                {existing.additionalCharges.length > 0 && (
                  <section className="overflow-hidden rounded-xl border bg-card">
                    <div className="border-b bg-muted/20 px-5 py-3">
                      <h3 className="text-sm font-semibold">Additional Charges</h3>
                    </div>
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/30">
                          <TableHead className="font-medium">Description</TableHead>
                          <TableHead className="text-right font-medium">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {existing.additionalCharges.map((charge) => (
                          <TableRow key={charge.id}>
                            <TableCell>{charge.description}</TableCell>
                            <TableCell className="text-right font-medium tabular-nums">{formatCurrency(charge.amount)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </section>
                )}

                {(existing.discountAmount > 0 || existing.notes) && (
                  <section className="rounded-xl border bg-card p-5 space-y-2">
                    <h3 className="text-sm font-semibold">Discount &amp; Notes</h3>
                    {existing.discountAmount > 0 && (
                      <p className="text-xs text-muted-foreground">
                        Discount: <span className="font-medium text-foreground tabular-nums">{formatCurrency(existing.discountAmount)}</span>
                      </p>
                    )}
                    {existing.notes && (
                      <p className="text-xs text-muted-foreground">{existing.notes}</p>
                    )}
                  </section>
                )}
              </div>

              <div className="lg:sticky lg:top-0">
                {summary && (
                  <PricingSummary
                    baseAmount={summary.baseAmount}
                    finishingAmount={summary.finishingAmount}
                    extraAmount={summary.extraAmount}
                    discountAmount={summary.discountAmount}
                    finalAmount={summary.finalAmount}
                  />
                )}
              </div>
            </div>
          ) : (
            <div className="grid items-start gap-6 lg:grid-cols-[1.85fr_1fr]">
              <div className="space-y-5">
                {(error || preview.error) && (
                  <div className="rounded-xl border border-error/30 bg-error-background px-4 py-3 text-xs text-error">
                    {error || preview.error}
                  </div>
                )}

                {/* Base Product Pricing */}
                <section className="rounded-xl border bg-card p-5">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">Base Product Pricing</h3>
                    <Button type="button" variant="outline" size="sm" className="h-7 text-xs" onClick={applyDefaultRates}>
                      <RotateCcw className="size-3.5" />
                      Use current rates
                    </Button>
                  </div>

                  <div className="grid items-end gap-4 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">Base rate (₹)</Label>
                      <Input
                        type="number"
                        min={0}
                        max={MAX_RATE}
                        step="0.01"
                        value={form.baseRate}
                        onChange={(e) => updateField('baseRate', Number(e.target.value))}
                        className="h-9 tabular-nums"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">Billable quantity</Label>
                      <div className="flex h-9 items-center rounded-md border bg-muted/30 px-3 text-sm tabular-nums">
                        {billableQuantity}
                      </div>
                    </div>
                    <div className="space-y-1.5 text-right">
                      <Label className="text-xs text-muted-foreground">Base amount</Label>
                      <div className="flex h-9 items-center justify-end text-sm font-medium tabular-nums">
                        {result ? formatCurrency(result.baseAmount) : '—'}
                      </div>
                    </div>
                  </div>
                </section>

                {/* Finishing Charges */}
                {job.finishingOptions.length > 0 && (
                  <section className="overflow-hidden rounded-xl border bg-card">
                    <div className="border-b bg-muted/20 px-5 py-3">
                      <h3 className="text-sm font-semibold">Finishing Charges</h3>
                    </div>
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/30">
                          <TableHead className="font-medium">Finishing</TableHead>
                          <TableHead className="w-28 font-medium">Rate (₹)</TableHead>
                          <TableHead className="w-40 font-medium">Basis</TableHead>
                          <TableHead className="text-right font-medium">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {form.finishingRates.map((item) => {
                          const option = job.finishingOptions.find((f) => f.id === item.finishingOptionId)
                          const line = result?.finishingLines.find((l) => l.id === item.finishingOptionId)
                          return (
                            <TableRow key={item.finishingOptionId}>
                              <TableCell className="font-medium">{option?.name ?? item.finishingOptionId}</TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  min={0}
                                  max={MAX_RATE}
                                  step="0.01"
                                  value={item.rate}
                                  onChange={(e) => updateFinishing(item.finishingOptionId, 'rate', Number(e.target.value))}
                                  className="h-8 tabular-nums"
                                />
                              </TableCell>
                              <TableCell>
                                <Select
                                  value={item.unit}
                                  onValueChange={(value) => updateFinishing(item.finishingOptionId, 'unit', value as PricingUnit)}
                                >
                                  <SelectTrigger className="h-8 text-xs">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {Object.entries(PRICING_UNIT_LABELS).map(([key, label]) => (
                                      <SelectItem key={key} value={key}>{label}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </TableCell>
                              <TableCell className="text-right font-medium tabular-nums">
                                {line ? formatCurrency(line.amount) : '—'}
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </section>
                )}

                {/* Additional Charges */}
                <section className="overflow-hidden rounded-xl border bg-card">
                  <div className="flex items-center justify-between gap-2 border-b bg-muted/20 px-5 py-3">
                    <h3 className="text-sm font-semibold">Additional Charges</h3>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs"
                      disabled={form.additionalCharges.length >= MAX_ADDITIONAL_CHARGES}
                      onClick={addCharge}
                    >
                      <Plus className="size-3.5" />
                      Add charge
                    </Button>
                  </div>
                  {form.additionalCharges.length > 0 ? (
                    <div className="divide-y p-4 space-y-3">
                      {form.additionalCharges.map((charge) => (
                        <div key={charge.id} className="flex items-center gap-2 pt-3 first:pt-0">
                          <Input
                            placeholder="Charge description"
                            value={charge.description}
                            onChange={(e) =>
                              updateField(
                                'additionalCharges',
                                form.additionalCharges.map((c) =>
                                  c.id === charge.id ? { ...c, description: e.target.value } : c,
                                ),
                              )
                            }
                            className="h-8 flex-1 text-xs"
                          />
                          <Input
                            type="number"
                            min={0}
                            step="0.01"
                            value={charge.amount}
                            onChange={(e) =>
                              updateField(
                                'additionalCharges',
                                form.additionalCharges.map((c) =>
                                  c.id === charge.id ? { ...c, amount: Number(e.target.value) } : c,
                                ),
                              )
                            }
                            className="h-8 w-28 text-xs tabular-nums"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8 text-muted-foreground hover:text-destructive"
                            onClick={() =>
                              updateField(
                                'additionalCharges',
                                form.additionalCharges.filter((c) => c.id !== charge.id),
                              )
                            }
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="p-4 text-xs text-muted-foreground">No additional charges added.</p>
                  )}
                </section>

                {/* Discount & Notes */}
                <section className="rounded-xl border bg-card p-5">
                  <h3 className="mb-3 text-sm font-semibold">Discount &amp; Notes</h3>
                  <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">Discount (₹)</Label>
                      <Input
                        type="number"
                        min={0}
                        step="0.01"
                        value={form.discountAmount}
                        onChange={(e) => updateField('discountAmount', Number(e.target.value))}
                        className="h-9 tabular-nums"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">Private pricing notes</Label>
                      <Textarea
                        rows={2}
                        placeholder="Internal notes for this quotation..."
                        value={form.notes ?? ''}
                        onChange={(e) => updateField('notes', e.target.value)}
                        className="text-xs"
                      />
                    </div>
                  </div>
                </section>
              </div>

              {/* Sticky Live Pricing Summary */}
              <div className="lg:sticky lg:top-0">
                {summary && (
                  <PricingSummary
                    baseAmount={summary.baseAmount}
                    finishingAmount={summary.finishingAmount}
                    extraAmount={summary.extraAmount}
                    discountAmount={summary.discountAmount}
                    finalAmount={summary.finalAmount}
                  />
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Action Footer */}
        <footer className="flex shrink-0 items-center justify-end gap-2 border-t bg-card px-6 py-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
          {!locked && (
            <Button type="button" onClick={handleSave} disabled={Boolean(preview.error)}>
              <Save className="size-4" />
              Save pricing
            </Button>
          )}
        </footer>
      </SheetContent>
    </Sheet>
  )
}
