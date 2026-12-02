import { useState } from 'react'

import {
  Pencil,
  Tags,
  Ruler,
  Package,
} from 'lucide-react'

import { Button } from '@/components/ui/button'

import { usePricingStore } from '@/stores/pricingStore'

import { catalogueService } from '@/services/mock/catalogueservice'

import {
  formatCurrency,
  formatDateTime,
} from '@/lib/formatters'

import {
  PRICING_UNIT_SUFFIXES,
} from '../config/pricing'

import type { ProductRate } from '../types/pricingtypes'

import RateEditDialog, {
  type RateEditTarget,
} from './RateEditDialog'

interface ProductRatesPanelProps {
  rates: ProductRate[]
}

export default function ProductRatesPanel({
  rates,
}: ProductRatesPanelProps) {
  const [target, setTarget] =
    useState<RateEditTarget | null>(null)

  const updateProductRate = usePricingStore(
    (state) => state.updateProductRate,
  )

  const products = catalogueService.getProducts()

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold">
          Base product rate catalogue
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Manage default printing rates for each product.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => {
          const rate = rates.find(
            (item) => item.productId === product.id,
          )

          const UnitIcon =
            product.measurementUnit === 'sqft'
              ? Ruler
              : Package

          return (
            <article
              key={product.id}
              className="rounded-xl border bg-card p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Tags className="size-5" />
                </div>

                <span className="rounded-md bg-muted px-2 py-1 text-xs capitalize">
                  {product.category}
                </span>
              </div>

              <h3 className="mt-4 font-semibold">
                {product.name}
              </h3>

              <p className="mt-1 min-h-10 text-xs leading-relaxed text-muted-foreground">
                {product.description}
              </p>

              <div className="mt-4 rounded-lg bg-muted/40 p-4">
                <p className="text-xs text-muted-foreground">
                  Current base rate
                </p>

                <div className="mt-1 flex flex-wrap items-baseline gap-1">
                  <span className="text-2xl font-bold tabular-nums">
                    {formatCurrency(rate?.rate ?? 0)}
                  </span>

                  <span className="text-xs text-muted-foreground">
                    {
                      PRICING_UNIT_SUFFIXES[
                        product.measurementUnit
                      ]
                    }
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <UnitIcon className="size-3.5" />

                  {product.measurementUnit === 'sqft'
                    ? 'Area-based pricing'
                    : 'Quantity-based pricing'}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                <p className="text-[11px] text-muted-foreground">
                  {rate
                    ? `Updated ${formatDateTime(rate.updatedAt)}`
                    : 'Rate not configured'}
                </p>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setTarget({
                      id: product.id,
                      name: product.name,
                      type: 'product',
                      rate: rate?.rate ?? 0,
                      unit: product.measurementUnit,
                    })
                  }
                >
                  <Pencil className="size-3.5" />
                  Edit rate
                </Button>
              </div>
            </article>
          )
        })}
      </div>

      {target && (
        <RateEditDialog
          key={target.id}
          target={target}
          onClose={() => setTarget(null)}
          onSave={(rate) => {
            updateProductRate(target.id, rate)
          }}
        />
      )}
    </section>
  )
}