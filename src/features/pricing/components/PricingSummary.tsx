import {
  IndianRupee,
  Calculator,
  LockKeyhole,
} from 'lucide-react'

import { formatCurrency } from '@/lib/formatters'

interface PricingSummaryProps {
  baseAmount: number
  finishingAmount: number
  extraAmount: number
  discountAmount: number
  finalAmount: number
  locked?: boolean
}

export default function PricingSummary({
  baseAmount,
  finishingAmount,
  extraAmount,
  discountAmount,
  finalAmount,
  locked = false,
}: PricingSummaryProps) {
  return (
    <section className="overflow-hidden rounded-xl border">
      <div className="bg-[#18211f] p-5 text-white">
        <div className="flex items-center gap-2">
          <Calculator className="size-4 text-[#f5a482]" />

          <h3 className="text-sm font-semibold">
            Pricing summary
          </h3>
        </div>

        <p className="mt-5 text-xs text-white/60">
          Final job amount
        </p>

        <div className="mt-1 flex items-center gap-1">
          <IndianRupee className="size-6" />

          <span className="text-3xl font-bold tabular-nums">
            {finalAmount.toLocaleString('en-IN', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </span>
        </div>

        <p className="mt-2 text-xs text-white/50">
          Exclusive of applicable GST
        </p>
      </div>

      <div className="space-y-4 bg-card p-5">
        {[
          ['Base product', baseAmount],
          ['Finishing charges', finishingAmount],
          ['Additional charges', extraAmount],
          ['Discount', -discountAmount],
        ].map(([label, amount]) => (
          <div
            key={label}
            className="flex items-center justify-between gap-3 text-sm"
          >
            <span className="text-muted-foreground">
              {label}
            </span>

            <span className="font-medium tabular-nums">
              {formatCurrency(Number(amount))}
            </span>
          </div>
        ))}

        <div className="flex justify-between border-t pt-4 text-sm font-bold">
          <span>Total</span>

          <span>{formatCurrency(finalAmount)}</span>
        </div>

        {locked && (
          <div className="flex items-start gap-2 rounded-lg bg-muted p-3">
            <LockKeyhole className="mt-0.5 size-4 shrink-0" />

            <p className="text-xs text-muted-foreground">
              This job has an issued invoice. Its pricing
              is locked.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}