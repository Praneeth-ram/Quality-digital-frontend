import { useState } from 'react'

import {
  ArrowDownToLine,
  ArrowUpFromLine,
  SlidersHorizontal,
} from 'lucide-react'

import { toast } from 'sonner'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

import JobFilterSelect from '@/features/jobs/components/JobFilterSelect'

import { useInventoryStore } from '@/stores/inventoryStore'
import { useJobStore } from '@/stores/jobStore'

import { cn } from '@/lib/utils'

import {
  INVENTORY_UNIT_LABELS,
} from '../config/inventory'

import {
  stockMovementSchema,
} from '../schemas/inventory.schema'

import {
  formatStockQuantity,
} from '../utils/inventoryMetrics'

import type {
  InventoryItem,
  StockTransactionType,
} from '@/types/inventorytypes'

interface StockMovementDialogProps {
  item: InventoryItem
  initialType?: StockTransactionType
  onClose: () => void
}

export default function StockMovementDialog({
  item,
  initialType = 'stock_in',
  onClose,
}: StockMovementDialogProps) {
  const recordMovement = useInventoryStore(
    (state) => state.recordMovement,
  )

  const jobs = useJobStore((state) => state.jobs)

  const [type, setType] =
    useState<StockTransactionType>(initialType)

  const [quantity, setQuantity] = useState('')
  const [jobId, setJobId] = useState('none')
  const [reference, setReference] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const amount = quantity.trim()
    ? Number(quantity)
    : Number.NaN

  const newStock =
    type === 'stock_in'
      ? item.currentStock + amount
      : type === 'stock_out'
        ? item.currentStock - amount
        : amount

  const validPreview =
    Number.isFinite(amount) &&
    amount >= 0 &&
    newStock >= 0 &&
    newStock <= 1_000_000_000

  const unit = INVENTORY_UNIT_LABELS[item.unit]

  function submit(event: React.FormEvent) {
    event.preventDefault()

    if (saving) return

    setError('')
    setSaving(true)

    try {
      const input = stockMovementSchema.parse({
        inventoryItemId: item.id,
        type,
        quantity: amount,

        jobId:
          type === 'stock_out' && jobId !== 'none'
            ? jobId
            : undefined,

        reference: reference.trim() || undefined,
        notes: notes.trim() || undefined,
      })

      recordMovement(
  input,
  useJobStore.getState().jobs,
)

      toast.success('Stock movement recorded')

      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to record stock movement.',
      )
    } finally {
      setSaving(false)
    }
  }

  const movementTypes = [
    {
      value: 'stock_in',
      label: 'Stock inward',
      icon: ArrowDownToLine,
    },
    {
      value: 'stock_out',
      label: 'Stock outward',
      icon: ArrowUpFromLine,
    },
    {
      value: 'adjustment',
      label: 'Adjustment',
      icon: SlidersHorizontal,
    },
  ] as const

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !saving) onClose()
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Record stock movement</DialogTitle>

          <DialogDescription>
            {item.name} · {item.sku}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-5">
          <div className="grid grid-cols-3 gap-2">
            {movementTypes.map((movement) => {
              const Icon = movement.icon

              return (
                <button
                  key={movement.value}
                  type="button"
                  aria-pressed={type === movement.value}
                  onClick={() => {
                    setType(movement.value)
                    setJobId('none')
                    setError('')
                  }}
                  className={cn(
                    'rounded-xl border p-3 text-left transition-colors',
                    type === movement.value
                      ? 'border-primary bg-primary/5'
                      : 'hover:bg-muted',
                  )}
                >
                  <Icon className="mb-2 size-5 text-primary" />

                  <p className="text-xs font-semibold">
                    {movement.label}
                  </p>
                </button>
              )
            })}
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#18211f] p-4 text-white">
            <div>
              <p className="text-xs text-white/60">
                Current balance
              </p>

              <p className="mt-2 text-xl font-bold">
                {formatStockQuantity(item.currentStock)}
              </p>

              <p className="text-xs text-white/60">
                {unit}
              </p>
            </div>

            <div>
              <p className="text-xs text-white/60">
                New balance
              </p>

              <p
                className={cn(
                  'mt-2 text-xl font-bold',
                  validPreview
                    ? 'text-[#8ad6bd]'
                    : 'text-[#fca5a5]',
                )}
              >
                {validPreview
                  ? formatStockQuantity(newStock)
                  : '—'}
              </p>

              <p className="text-xs text-white/60">
                {unit}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="movement-quantity">
              {type === 'adjustment'
                ? 'Corrected stock balance'
                : 'Movement quantity'}
              {' '}({unit}) *
            </Label>

            <Input
              id="movement-quantity"
              type="number"
              min={0}
              step="0.001"
              value={quantity}
              onChange={(event) =>
                setQuantity(event.target.value)
              }
              placeholder="Enter quantity"
              required
            />

            {type === 'stock_out' &&
              Number.isFinite(amount) &&
              amount > item.currentStock && (
                <p className="text-xs text-destructive">
                  Insufficient available stock.
                </p>
              )}
          </div>

          {type === 'stock_out' && (
            <JobFilterSelect
              label="Linked production job (optional)"
              value={jobId}
              onChange={setJobId}
              options={[
                {
                  value: 'none',
                  label: 'General stock outward',
                },
                ...jobs.map((job) => ({
                  value: job.id,
                  label: `${job.jobNumber} — ${job.title}`,
                })),
              ]}
            />
          )}

          <div className="space-y-2">
            <Label htmlFor="movement-reference">
              Reference (optional)
            </Label>

            <Input
              id="movement-reference"
              value={reference}
              maxLength={100}
              onChange={(event) =>
                setReference(event.target.value)
              }
              placeholder="Purchase or material reference"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="movement-notes">
              {type === 'adjustment'
                ? 'Adjustment reason *'
                : 'Notes (optional)'}
            </Label>

            <Textarea
              id="movement-notes"
              rows={3}
              maxLength={1000}
              value={notes}
              onChange={(event) =>
                setNotes(event.target.value)
              }
              required={type === 'adjustment'}
              placeholder="Enter stock movement information"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="break-words rounded-lg bg-[#feecec] p-3 text-xs text-destructive"
            >
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={
                saving ||
                !validPreview ||
                newStock === item.currentStock ||
                (
                  type !== 'adjustment' &&
                  amount <= 0
                ) ||
                (
                  type === 'adjustment' &&
                  !notes.trim()
                )
              }
            >
              Confirm movement
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}