import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { PackagePlus, Save } from 'lucide-react'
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

import JobFilterSelect from '@/features/jobs/components/JobFilterSelect'

import { useInventoryStore } from '@/stores/inventoryStore'

import {
  INVENTORY_CATEGORIES,
  INVENTORY_CATEGORY_LABELS,
  INVENTORY_UNITS,
  INVENTORY_UNIT_LABELS,
} from '../config/inventory'

import {
  inventoryItemSchema,
  INVENTORY_DEFAULT_VALUES,
  type InventoryFormValues,
} from '../schemas/inventory.schema'

import type {
  InventoryItem,
  InventoryCategory,
  InventoryUnit,
} from '@/types/inventorytypes'

interface InventoryFormDialogProps {
  item?: InventoryItem
  onClose: () => void
}

export default function InventoryFormDialog({
  item,
  onClose,
}: InventoryFormDialogProps) {
  const createItem = useInventoryStore(
    (state) => state.createItem,
  )

  const updateItem = useInventoryStore(
    (state) => state.updateItem,
  )

  const [error, setError] = useState('')

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<InventoryFormValues>({
    resolver: zodResolver(inventoryItemSchema),

    defaultValues: item
      ? {
          sku: item.sku,
          name: item.name,
          category: item.category,
          unit: item.unit,
          currentStock: item.currentStock,
          minimumStock: item.minimumStock,
        }
      : INVENTORY_DEFAULT_VALUES,
  })

  const category = useWatch({
    control,
    name: 'category',
  })

  const unit = useWatch({
    control,
    name: 'unit',
  })

  function onSubmit(values: InventoryFormValues) {
    setError('')

    try {
      if (item) {
        updateItem(item.id, {
          sku: values.sku,
          name: values.name,
          category: values.category,
          unit: values.unit,
          minimumStock: values.minimumStock,
        })
      } else {
        createItem(values)
      }

      toast.success(
        item ? 'Material updated' : 'Material created',
      )

      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save material.',
      )
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isSubmitting) onClose()
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-[580px]">
        <DialogHeader>
          <div className="mb-2 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <PackagePlus className="size-6" />
          </div>

          <DialogTitle>
            {item ? 'Edit material' : 'Add material'}
          </DialogTitle>

          <DialogDescription>
            Configure material details and stock thresholds.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
          noValidate
        >
          <div className="space-y-2">
            <Label htmlFor="material-sku">SKU *</Label>

            <Input
              id="material-sku"
              className="uppercase"
              placeholder="MAT-FLX-002"
              {...register('sku')}
            />

            {errors.sku && (
              <p className="text-xs text-destructive">
                {errors.sku.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="material-name">
              Material name *
            </Label>

            <Input
              id="material-name"
              placeholder="Enter material name"
              {...register('name')}
            />

            {errors.name && (
              <p className="text-xs text-destructive">
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <JobFilterSelect
              label="Category"
              value={category}
              onChange={(value) =>
                setValue(
                  'category',
                  value as InventoryCategory,
                  { shouldValidate: true },
                )
              }
              options={INVENTORY_CATEGORIES.map(
                (value) => ({
                  value,
                  label: INVENTORY_CATEGORY_LABELS[value],
                }),
              )}
            />

            {item ? (
              <div className="space-y-2">
                <Label>Measurement unit</Label>

                <div className="rounded-md border bg-muted px-3 py-2 text-sm">
                  {INVENTORY_UNIT_LABELS[item.unit]}
                </div>
              </div>
            ) : (
              <JobFilterSelect
                label="Measurement unit"
                value={unit}
                onChange={(value) =>
                  setValue(
                    'unit',
                    value as InventoryUnit,
                    { shouldValidate: true },
                  )
                }
                options={INVENTORY_UNITS.map(
                  (value) => ({
                    value,
                    label: INVENTORY_UNIT_LABELS[value],
                  }),
                )}
              />
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="opening-stock">
                {item ? 'Current stock' : 'Opening stock'}
              </Label>

              <Input
                id="opening-stock"
                type="number"
                min={0}
                step="0.001"
                readOnly={Boolean(item)}
                {...register('currentStock', {
                  valueAsNumber: true,
                })}
              />

              {errors.currentStock && (
                <p className="text-xs text-destructive">
                  {errors.currentStock.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="minimum-stock">
                Minimum stock *
              </Label>

              <Input
                id="minimum-stock"
                type="number"
                min={0}
                step="0.001"
                {...register('minimumStock', {
                  valueAsNumber: true,
                })}
              />

              {errors.minimumStock && (
                <p className="text-xs text-destructive">
                  {errors.minimumStock.message}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-lg bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
            {item
              ? 'Use stock inward, outward or adjustment to change the stock balance.'
              : 'Opening stock will be recorded as the first stock inward transaction.'}
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-[#feecec] p-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isSubmitting}
            >
              <Save className="size-4" />

              {item ? 'Save changes' : 'Create material'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}