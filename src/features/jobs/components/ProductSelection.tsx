import {
  Image,
  Sticker,
  PanelsTopLeft,
  Signpost,
  Package,
  Check,
} from 'lucide-react'

import { cn } from '@/lib/utils'

import type {
  Product,
  ProductCategory,
} from '@/types/producttypes'

const categoryIcons = {
  flex: Image,
  vinyl: Sticker,
  board: PanelsTopLeft,
  signage: Signpost,
  other: Package,
}

const categoryLabels: Record<ProductCategory, string> = {
  flex: 'Flex printing',
  vinyl: 'Vinyl printing',
  board: 'Board printing',
  signage: 'Signage',
  other: 'Other products',
}

interface ProductSelectionProps {
  products: readonly Product[]
  value: string
  onChange: (product: Product) => void
  error?: string
}

export default function ProductSelection({
  products,
  value,
  onChange,
  error,
}: ProductSelectionProps) {
  return (
    <div className="space-y-3">
      <label className="text-sm font-medium">
        Product type

        <span className="ml-1 text-destructive">*</span>
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        {products.map((product) => {
          const Icon = categoryIcons[product.category]

          const selected = product.id === value

          return (
            <button
              key={product.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(product)}
              className={cn(
                'relative flex items-start gap-3 rounded-xl border bg-card p-4 text-left transition-all',
                'hover:border-primary/60 hover:shadow-sm',
                selected &&
                  'border-primary bg-accent/30 ring-1 ring-primary/20',
              )}
            >
              <div
                className={cn(
                  'flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted',
                  selected && 'bg-accent text-[#b74a20]',
                )}
              >
                <Icon className="size-5" />
              </div>

              <span className={cn('mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border-2 border-foreground/40 bg-background shadow-sm', selected && 'border-primary bg-primary')}>
                {selected && <Check className="size-3 text-primary-foreground" />}
              </span>

              <div className="min-w-0 flex-1">
                <p className="pr-3 text-sm font-semibold">
                  {product.name}
                </p>

                <p className="mt-1 text-[11px] text-muted-foreground">
                  {categoryLabels[product.category]}
                </p>

                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {product.description}
                </p>

                <span className="mt-2 inline-flex rounded-md bg-muted px-2 py-1 text-[10px] font-medium">
                  {product.measurementUnit === 'sqft'
                    ? 'Area-based'
                    : 'Piece-based'}
                </span>
              </div>

            </button>
          )
        })}
      </div>

      {products.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No active products available.
        </p>
      )}

      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
