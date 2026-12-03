import {
  useMemo,
  useState,
} from 'react'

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
import { useFinanceStore } from '@/stores/financeStore'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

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

import type {
  JobPricingInput,
  PricingUnit,
} from '../types/pricingtypes'

import PricingSummary from './PricingSummary'

interface JobPricingSheetProps {
  job: Job
  onClose: () => void
}

export default function JobPricingSheet({
  job,
  onClose,
}: JobPricingSheetProps) {
  const productRates = usePricingStore(
    (state) => state.productRates,
  )

  const finishingRates = usePricingStore(
    (state) => state.finishingRates,
  )

  const existing = usePricingStore(
    (state) =>
      state.jobPricing.find(
        (item) => item.jobId === job.id,
      ),
  )

  const saveJobPricing = usePricingStore(
    (state) => state.saveJobPricing,
  )

  const product = catalogueService.getProductById(
    job.productId,
  )

  const customer = catalogueService.getCustomerById(
    job.customerId,
  )

  const locked = useFinanceStore(
  (state) =>
    state.invoices.some(
      (invoice) =>
        invoice.status === 'issued' &&
        invoice.jobIds.includes(job.id),
    ),
)

  const [form, setForm] = useState<JobPricingInput>(
    () =>
      getPricingDefaults(
        job,
        productRates,
        finishingRates,
        existing,
      ),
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
        error:
          err instanceof Error
            ? err.message
            : 'Invalid pricing details.',
      }
    }
  }, [job, form])

  function updateField<K extends keyof JobPricingInput>(
    key: K,
    value: JobPricingInput[K],
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }))

    setError('')
  }

  function updateFinishing(
    id: string,
    field: 'rate' | 'unit',
    value: number | PricingUnit,
  ) {
    setForm((current) => ({
      ...current,

      finishingRates: current.finishingRates.map(
        (item) => {
          if (item.finishingOptionId !== id) {
            return item
          }

          return field === 'rate'
            ? { ...item, rate: Number(value) }
            : { ...item, unit: value as PricingUnit }
        },
      ),
    }))

    setError('')
  }

  function addCharge() {
    if (
      form.additionalCharges.length >=
      MAX_ADDITIONAL_CHARGES
    ) {
      return
    }

    updateField('additionalCharges', [
      ...form.additionalCharges,
      {
        id: crypto.randomUUID(),
        description: '',
        amount: 0,
      },
    ])
  }

  function applyDefaultRates() {
    const defaults = getPricingDefaults(
      job,
      productRates,
      finishingRates,
    )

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
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save pricing.',
      )
    }
  }

  const result = preview.result

  const summary =
    locked && existing
      ? {
          baseAmount: existing.baseAmount,
          finishingAmount: sumMoney(
            existing.finishingLines.map(
              (line) => line.amount,
            ),
          ),
          extraAmount: sumMoney(
            existing.additionalCharges.map(
              (charge) => charge.amount,
            ),
          ),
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
      ).toLocaleString('en-IN', {
        maximumFractionDigits: 4,
      })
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
        className="flex flex-col gap-0 overflow-hidden bg-background p-0"
      >
        <SheetHeader className="border-b bg-card px-6 py-5 pr-12">
          <div className="flex items-center gap-2">
            <Tags className="size-4 text-primary" />

            <span className="font-mono text-xs text-muted-foreground">
              {job.jobNumber}
            </span>
          </div>

          <SheetTitle className="text-xl font-bold">
            {locked
              ? 'Job pricing details'
              : existing
                ? 'Edit job pricing'
                : 'Set job pricing'}
          </SheetTitle>

          <SheetDescription>
            {job.title} · {customer?.name}
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="grid items-start gap-5 lg:grid-cols-[1fr_280px]">
            <div className="space-y-5">
              {locked && (
                <div className="flex items-center gap-2 rounded-lg border bg-muted p-4 text-sm">
                  <LockKeyhole className="size-4 shrink-0" />
                  Pricing locked by issued invoice.
                </div>
              )}

              <fieldset
                disabled={locked}
                className="space-y-5"
              >
                <section className="space-y-4 rounded-xl border bg-card p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold">
                      Base product pricing
                    </h3>

                    {!locked && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={applyDefaultRates}
                      >
                        <RotateCcw className="size-3.5" />
                        Use current rates
                      </Button>
                    )}
                  </div>

                  <div className="rounded-lg bg-muted/50 p-4">
                    <p className="text-sm font-semibold">
                      {product?.name}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {job.quantity} pieces
                      {job.dimensions &&
                        ` · ${job.dimensions.width} × ${job.dimensions.height} ${job.dimensions.unit}`}
                    </p>

                    <p className="mt-3 text-xs text-muted-foreground">
                      Billable quantity
                    </p>

                    <p className="mt-1 font-semibold">
                      {billableQuantity}{' '}
                      {product?.measurementUnit === 'sqft'
                        ? 'sq ft'
                        : 'pieces'}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="base-rate">
                      Rate (₹ / {product?.measurementUnit})
                    </Label>

                    <Input
                      id="base-rate"
                      type="number"
                      min={0}
                      max={MAX_RATE}
                      step="0.01"
                      value={form.baseRate || ''}
                      className="[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      onChange={(event) =>
                        updateField(
                          'baseRate',
                          Number(event.target.value),
                        )
                      }
                    />
                  </div>

                  <div className="flex justify-between border-t pt-3 text-sm">
                    <span>Base amount</span>

                    <span className="font-semibold">
                      {formatCurrency(
                        locked
                          ? existing?.baseAmount ?? 0
                          : result?.baseAmount ?? 0,
                      )}
                    </span>
                  </div>
                </section>

                <section className="space-y-4 rounded-xl border bg-card p-5">
                  <h3 className="font-semibold">
                    Finishing charges
                  </h3>

                  {job.finishingOptions.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      No finishing options selected.
                    </p>
                  )}

                  {job.finishingOptions.map((option) => {
                    const rate = form.finishingRates.find(
                      (item) =>
                        item.finishingOptionId === option.id,
                    )

                    const line = (
                      locked
                        ? existing?.finishingLines
                        : result?.finishingLines
                    )?.find(
                      (item) => item.id === option.id,
                    )

                    return (
                      <div
                        key={option.id}
                        className="space-y-3 rounded-lg border p-3"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-medium">
                            {option.name}
                          </p>

                          <p className="text-sm font-semibold">
                            {formatCurrency(line?.amount ?? 0)}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1.5">
                            <Label htmlFor={`rate-${option.id}`}>
                              Rate (₹)
                            </Label>

                            <Input
                              id={`rate-${option.id}`}
                              type="number"
                              min={0}
                              max={MAX_RATE}
                              step="0.01"
                              value={rate?.rate || ''}
                              className="[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                              onChange={(event) =>
                                updateFinishing(
                                  option.id,
                                  'rate',
                                  Number(event.target.value),
                                )
                              }
                            />
                          </div>

                          <div className="space-y-1.5">
                            <Label>Pricing basis</Label>

                            <Select
                              disabled={locked}
                              value={rate?.unit ?? 'flat'}
                              onValueChange={(value) =>
                                updateFinishing(
                                  option.id,
                                  'unit',
                                  value as PricingUnit,
                                )
                              }
                            >
                              <SelectTrigger
                                aria-label={`${option.name} pricing basis`}
                              >
                                <SelectValue />
                              </SelectTrigger>

                              <SelectContent>
                                {Object.entries(
                                  PRICING_UNIT_LABELS,
                                ).map(([value, label]) => (
                                  <SelectItem
                                    key={value}
                                    value={value}
                                  >
                                    {label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {line && (
                          <p className="text-xs text-muted-foreground">
                            {line.quantity.toLocaleString(
                              'en-IN',
                              { maximumFractionDigits: 4 },
                            )}{' '}
                            × {formatCurrency(line.rate)}
                          </p>
                        )}
                      </div>
                    )
                  })}
                </section>

                <section className="space-y-4 rounded-xl border bg-card p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold">
                      Additional charges
                    </h3>

                    {!locked && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={addCharge}
                        disabled={
                          form.additionalCharges.length >=
                          MAX_ADDITIONAL_CHARGES
                        }
                      >
                        <Plus className="size-4" />
                        Add
                      </Button>
                    )}
                  </div>

                  {form.additionalCharges.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      No additional charges.
                    </p>
                  )}

                  {form.additionalCharges.map((charge) => (
                    <div
                      key={charge.id}
                      className="grid grid-cols-[1fr_100px_auto] items-end gap-2"
                    >
                      <div className="space-y-1.5">
                        <Label htmlFor={`description-${charge.id}`}>
                          Description
                        </Label>

                        <Input
                          id={`description-${charge.id}`}
                          maxLength={150}
                          placeholder="Charge description"
                          value={charge.description}
                          onChange={(event) =>
                            updateField(
                              'additionalCharges',
                              form.additionalCharges.map(
                                (item) =>
                                  item.id === charge.id
                                    ? {
                                        ...item,
                                        description:
                                          event.target.value,
                                      }
                                    : item,
                              ),
                            )
                          }
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor={`amount-${charge.id}`}>
                          Amount (₹)
                        </Label>

                        <Input
                          id={`amount-${charge.id}`}
                          type="number"
                          min={0}
                          step="0.01"
                          value={charge.amount || ''}
                          className="[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                          onChange={(event) =>
                            updateField(
                              'additionalCharges',
                              form.additionalCharges.map(
                                (item) =>
                                  item.id === charge.id
                                    ? {
                                        ...item,
                                        amount: Number(
                                          event.target.value,
                                        ),
                                      }
                                    : item,
                              ),
                            )
                          }
                        />
                      </div>

                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Remove charge"
                        onClick={() =>
                          updateField(
                            'additionalCharges',
                            form.additionalCharges.filter(
                              (item) => item.id !== charge.id,
                            ),
                          )
                        }
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </section>

                <section className="space-y-4 rounded-xl border bg-card p-5">
                  <h3 className="font-semibold">
                    Discount and notes
                  </h3>

                  <div className="space-y-2">
                    <Label htmlFor="discount">
                      Discount amount (₹)
                    </Label>

                    <Input
                      id="discount"
                      type="number"
                      min={0}
                      step="0.01"
                      value={form.discountAmount || ''}
                      className="[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      onChange={(event) =>
                        updateField(
                          'discountAmount',
                          Number(event.target.value),
                        )
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="pricing-notes">
                      Private pricing notes
                    </Label>

                    <Textarea
                      id="pricing-notes"
                      rows={4}
                      maxLength={1000}
                      placeholder="Pricing adjustments or agreed customer rates..."
                      value={form.notes ?? ''}
                      onChange={(event) =>
                        updateField(
                          'notes',
                          event.target.value,
                        )
                      }
                    />

                    <p className="text-xs text-muted-foreground">
                      Visible to Super Admin only.
                    </p>
                  </div>
                </section>
              </fieldset>
            </div>

            <div className="space-y-4 lg:sticky lg:top-0">
              {summary ? (
                <PricingSummary
                  baseAmount={summary.baseAmount}
                  finishingAmount={summary.finishingAmount}
                  extraAmount={summary.extraAmount}
                  discountAmount={summary.discountAmount}
                  finalAmount={summary.finalAmount}
                  locked={locked}
                />
              ) : (
                <div className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">
                  Enter valid pricing details to calculate
                  the final amount.
                </div>
              )}

              {!locked && preview.error && (
                <div
                  role="alert"
                  className="rounded-lg bg-[#feecec] p-3 text-xs text-[#b91c1c]"
                >
                  {preview.error}
                </div>
              )}

              <p className="text-xs leading-relaxed text-muted-foreground">
                Saving pricing does not generate an invoice
                or record a payment.
              </p>
            </div>
          </div>
        </div>

        <footer className="space-y-3 border-t bg-card p-4">
          {error && (
            <p
              role="alert"
              className="text-sm text-destructive"
            >
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={onClose}
            >
              {locked ? 'Close' : 'Cancel'}
            </Button>

            {!locked && (
              <Button
                disabled={!result}
                onClick={handleSave}
              >
                <Save className="size-4" />
                Save pricing
              </Button>
            )}
          </div>
        </footer>
      </SheetContent>
    </Sheet>
  )
}
