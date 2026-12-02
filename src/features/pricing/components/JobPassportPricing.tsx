import { useEffect } from 'react'

import {
  Tags,
  LockKeyhole,
  ArrowUpRight,
} from 'lucide-react'

import { Link } from 'react-router-dom'
import { useFinanceStore } from '@/stores/financeStore'
import { Button } from '@/components/ui/button'

import { useAuthStore } from '@/stores/authStore'
import { usePricingStore } from '@/stores/pricingStore'

import {
  formatCurrency,
  formatDateTime,
} from '@/lib/formatters'

import type { Job } from '@/types/jobtypes'

interface JobPassportPricingProps {
  job: Job
}

export default function JobPassportPricing({
  job,
}: JobPassportPricingProps) {
  const user = useAuthStore((state) => state.user)

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated,
  )

  const initialize = usePricingStore(
    (state) => state.initialize,
  )

  const canAccess = Boolean(
    isAuthenticated &&
    user?.isActive &&
    user.role === 'super_admin',
  )

  const pricing = usePricingStore(
    (state) =>
      canAccess
        ? state.jobPricing.find(
            (item) => item.jobId === job.id,
          )
        : undefined,
  )

  useEffect(() => {
    if (canAccess) {
      initialize()
    }
  }, [canAccess, initialize])

  if (!canAccess) return null

  const locked = useFinanceStore(
  (state) =>
    canAccess &&
    state.invoices.some(
      (invoice) =>
        invoice.status === 'issued' &&
        invoice.jobIds.includes(job.id),
    ),
)

  return (
    <section className="rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Tags className="size-4 text-primary" />

          <h3 className="text-sm font-semibold">
            Job pricing
          </h3>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-[11px] font-medium">
          <LockKeyhole className="size-3" />
          Owner only
        </span>
      </div>

      {pricing ? (
        <div className="mt-5 space-y-3">
          {[
            ['Base price', pricing.baseAmount],
            ['Additional charges', pricing.additionalAmount],
            ['Discount', -pricing.discountAmount],
          ].map(([label, amount]) => (
            <div
              key={label}
              className="flex items-center justify-between text-sm"
            >
              <span className="text-muted-foreground">
                {label}
              </span>

              <span className="font-medium">
                {formatCurrency(Number(amount))}
              </span>
            </div>
          ))}

          <div className="flex items-center justify-between border-t pt-4">
            <div>
              <p className="text-sm font-semibold">
                Final amount
              </p>

              <p className="text-xs text-muted-foreground">
                Before GST
              </p>
            </div>

            <p className="text-xl font-bold text-primary">
              {formatCurrency(pricing.finalAmount)}
            </p>
          </div>

          <p className="text-[11px] text-muted-foreground">
            Updated {formatDateTime(pricing.updatedAt)}
          </p>
        </div>
      ) : (
        <div className="mt-4 rounded-lg bg-[#fff3db] p-3 text-xs text-[#b45309]">
          Pricing has not been configured for this job.
        </div>
      )}

      <Button
        asChild
        variant="outline"
        className="mt-4 w-full"
      >
        <Link
          to={`/pricing?job=${encodeURIComponent(job.id)}`}
        >
          {locked
            ? 'View locked pricing'
            : pricing
              ? 'Manage pricing'
              : 'Set job pricing'}

          <ArrowUpRight className="size-4" />
        </Link>
      </Button>
    </section>
  )
}