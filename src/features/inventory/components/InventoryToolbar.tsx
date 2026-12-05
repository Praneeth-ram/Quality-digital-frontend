import {
  Search,
  RotateCcw,
} from 'lucide-react'

import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

import JobFilterSelect from '@/features/jobs/components/JobFilterSelect'

import {
  INVENTORY_CATEGORY_LABELS,
  STOCK_STATUS_LABELS,
} from '../config/inventory'

import type { InventoryFilter } from '../hooks/useInventory'
import type { InventorySort } from '../hooks/useInventory'

import type {
  InventoryCategory,
} from '@/types/inventorytypes'

interface InventoryToolbarProps {
  search: string
  status: InventoryFilter
  category: InventoryCategory | 'all'
  total: number
  sort: InventorySort
  activeFilterCount: number

  onSearch: (value: string) => void
  onStatus: (value: InventoryFilter) => void

  onCategory: (
    value: InventoryCategory | 'all',
  ) => void

  onReset: () => void
  onSort: (value: InventorySort) => void
}

export default function InventoryToolbar({
  search,
  status,
  category,
  total,
  sort,
  activeFilterCount,
  onSearch,
  onStatus,
  onCategory,
  onReset,
  onSort,
}: InventoryToolbarProps) {
  return (
    <div className="space-y-4 border-b p-4">
      <div>
        <h2 className="font-semibold">
          Material directory
        </h2>

        <p className="mt-1 text-xs text-muted-foreground">
          {total} matching materials
        </p>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            aria-label="Search materials"
            value={search}
            onChange={(event) =>
              onSearch(event.target.value)
            }
            placeholder="Search material name or SKU..."
            className="pl-9"
          />
        </div>

        <div className="lg:w-48">
          <JobFilterSelect
            label="Category"
            value={category}
            onChange={(value) =>
              onCategory(
                value as InventoryCategory | 'all',
              )
            }
            options={[
              {
                value: 'all',
                label: 'All categories',
              },
              ...Object.entries(
                INVENTORY_CATEGORY_LABELS,
              ).map(([value, label]) => ({
                value,
                label,
              })),
            ]}
          />
        </div>

        <div className="lg:w-40">
          <JobFilterSelect
            label="Stock status"
            value={status}
            onChange={(value) =>
              onStatus(value as InventoryFilter)
            }
            options={[
              {
                value: 'all',
                label: 'All statuses',
              },
              ...Object.entries(
                STOCK_STATUS_LABELS,
              ).map(([value, label]) => ({
                value,
                label,
              })),
            ]}
          />
        </div>

        <div className="lg:w-44">
          <JobFilterSelect
            label="Sort by"
            value={sort}
            onChange={(value) => onSort(value as InventorySort)}
            options={[
              { value: 'name', label: 'Material name' },
              { value: 'stock_low', label: 'Lowest stock' },
              { value: 'updated', label: 'Recently updated' },
            ]}
          />
        </div>

        {activeFilterCount > 0 && (
          <span className="self-center rounded-full bg-[#fce9df] px-2.5 py-1 text-[11px] font-medium text-[#b74a20]">
            {activeFilterCount} filters applied
          </span>
        )}

        <Button
          variant="outline"
          onClick={onReset}
        >
          <RotateCcw className="size-4" />
          Reset
        </Button>
      </div>
    </div>
  )
}
