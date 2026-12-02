import { useState } from 'react'

import {
  Pencil,
  Layers3,
} from 'lucide-react'

import { Button } from '@/components/ui/button'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import { usePricingStore } from '@/stores/pricingStore'

import { catalogueService } from '@/services/mock/catalogueservice'

import {
  formatCurrency,
  formatDateTime,
} from '@/lib/formatters'

import {
  PRICING_UNIT_LABELS,
} from '../config/pricing'

import type { FinishingRate } from '../types/pricingtypes'

import RateEditDialog, {
  type RateEditTarget,
} from './RateEditDialog'

interface FinishingRatesPanelProps {
  rates: FinishingRate[]
}

export default function FinishingRatesPanel({
  rates,
}: FinishingRatesPanelProps) {
  const [target, setTarget] =
    useState<RateEditTarget | null>(null)

  const updateFinishingRate = usePricingStore(
    (state) => state.updateFinishingRate,
  )

  const options =
    catalogueService.getFinishingOptions()

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold">
          Finishing rate catalogue
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Configure charges for lamination, cutting,
          board mounting and other finishing requirements.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow>
                <TableHead>Finishing option</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Pricing basis</TableHead>
                <TableHead className="text-right">
                  Rate
                </TableHead>
                <TableHead>Last updated</TableHead>
                <TableHead className="text-right">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {options.map((option) => {
                const rate = rates.find(
                  (item) =>
                    item.finishingOptionId === option.id,
                )

                return (
                  <TableRow key={option.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Layers3 className="size-4" />
                        </div>

                        <div>
                          <p className="text-sm font-medium">
                            {option.name}
                          </p>

                          <p className="font-mono text-[11px] text-muted-foreground">
                            {option.id}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="capitalize">
                      {option.type.replaceAll('_', ' ')}
                    </TableCell>

                    <TableCell>
                      {PRICING_UNIT_LABELS[
                        rate?.unit ?? 'flat'
                      ]}
                    </TableCell>

                    <TableCell className="text-right font-semibold tabular-nums">
                      {formatCurrency(rate?.rate ?? 0)}
                    </TableCell>

                    <TableCell className="text-xs text-muted-foreground">
                      {rate
                        ? formatDateTime(rate.updatedAt)
                        : 'Not configured'}
                    </TableCell>

                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setTarget({
                            id: option.id,
                            name: option.name,
                            type: 'finishing',
                            rate: rate?.rate ?? 0,
                            unit: rate?.unit ?? 'flat',
                          })
                        }
                      >
                        <Pencil className="size-3.5" />
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      {target && (
        <RateEditDialog
          key={target.id}
          target={target}
          onClose={() => setTarget(null)}
          onSave={(rate, unit) => {
            updateFinishingRate(
              target.id,
              rate,
              unit,
            )
          }}
        />
      )}
    </section>
  )
}