import { useState } from 'react'

import { toast } from 'sonner'
import { Save } from 'lucide-react'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import {
  MAX_RATE,
  PRICING_UNIT_LABELS,
} from '../config/pricing'

import type { PricingUnit } from '../types/pricingtypes'

export interface RateEditTarget {
  id: string
  name: string
  type: 'product' | 'finishing'
  rate: number
  unit: PricingUnit
}

interface RateEditDialogProps {
  target: RateEditTarget
  onSave: (
    rate: number,
    unit: PricingUnit,
  ) => void
  onClose: () => void
}

export default function RateEditDialog({
  target,
  onSave,
  onClose,
}: RateEditDialogProps) {
  const [rate, setRate] = useState(
    String(target.rate),
  )

  const [unit, setUnit] =
    useState<PricingUnit>(target.unit)

  const [error, setError] = useState('')

  function handleSave() {
    try {
      if (!rate.trim()) {
        throw new Error('Enter a valid rate.')
      }

      onSave(Number(rate), unit)

      toast.success('Rate updated successfully.')

      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update rate.',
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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit rate</DialogTitle>

          <DialogDescription>
            {target.name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-3">
          <div className="space-y-2">
            <Label htmlFor="catalogue-rate">
              Rate (₹)
            </Label>

            <Input
              id="catalogue-rate"
              type="number"
              min={0}
              max={MAX_RATE}
              step="0.01"
              value={rate === '0' ? '' : rate}
              className="[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              onChange={(event) => {
                setRate(event.target.value)
                setError('')
              }}
            />
          </div>

          <div className="space-y-2">
            <Label>Pricing basis</Label>

            {target.type === 'product' ? (
              <div className="rounded-lg border bg-muted/50 p-3 text-sm">
                {PRICING_UNIT_LABELS[unit]}
              </div>
            ) : (
              <Select
                value={unit}
                onValueChange={(value) =>
                  setUnit(value as PricingUnit)
                }
              >
                <SelectTrigger aria-label="Pricing basis">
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
            )}
          </div>

          <div className="rounded-lg bg-[#fff3db] p-3 text-xs leading-relaxed text-[#92400e]">
            Updating a catalogue rate changes the default
            for future pricing. Previously saved job prices
            and issued invoices remain unchanged.
          </div>

          {error && (
            <p
              role="alert"
              className="text-sm text-destructive"
            >
              {error}
            </p>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
          >
            Cancel
          </Button>

          <Button onClick={handleSave}>
            <Save className="size-4" />
            Save rate
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
