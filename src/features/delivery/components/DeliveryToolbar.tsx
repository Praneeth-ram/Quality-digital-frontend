import {
  Search,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import JobFilterSelect from '@/features/jobs/components/JobFilterSelect'

import { cn } from '@/lib/utils'

import type { Customer } from '@/types/customertypes'

import type {
  DeliveryFilter,
  DeliveryFilters,
} from '../types/deliverytypes'

interface DeliveryToolbarProps {
  filters: DeliveryFilters
  customers: readonly Customer[]
  updateFilter: <K extends keyof DeliveryFilters>(
    key: K,
    value: DeliveryFilters[K],
  ) => void
  resetFilters: () => void
}

const tabs: {
  label: string
  value: DeliveryFilter
}[] = [
  { label: 'All deliveries', value: 'all' },
  { label: 'Ready', value: 'ready' },
  { label: 'Due today', value: 'due_today' },
  { label: 'Overdue', value: 'overdue' },
  { label: 'Delivered', value: 'delivered' },
  {
    label: 'Delivered today',
    value: 'delivered_today',
  },
]

export default function DeliveryToolbar({
  filters,
  customers,
  updateFilter,
  resetFilters,
}: DeliveryToolbarProps) {
  return (
    <div className="space-y-4 border-b p-4">
      <div className="flex gap-1 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            aria-pressed={filters.status === tab.value}
            onClick={() =>
              updateFilter('status', tab.value)
            }
            className={cn(
              'shrink-0 rounded-md px-3 py-2 text-xs font-medium transition-colors',
              filters.status === tab.value
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            aria-label="Search deliveries"
            value={filters.search}
            onChange={(event) =>
              updateFilter(
                'search',
                event.target.value,
              )
            }
            placeholder="Search job ID, customer or phone..."
            className="pl-9"
          />
        </div>

        <Button
          variant="outline"
          onClick={resetFilters}
        >
          <RotateCcw className="size-4" />
          Reset filters
        </Button>
      </div>

      <div className="rounded-lg border bg-muted/20 p-3">
        <div className="mb-3 flex items-center gap-2">
          <SlidersHorizontal className="size-3.5 text-muted-foreground" />

          <span className="text-xs font-semibold">
            Delivery filters
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <JobFilterSelect
            label="Customer"
            value={filters.customerId}
            onChange={(value) =>
              updateFilter('customerId', value)
            }
            options={[
              {
                value: 'all',
                label: 'All customers',
              },
              ...customers.map((customer) => ({
                value: customer.id,
                label: customer.name,
              })),
            ]}
          />

          <div className="space-y-2">
            <label
              htmlFor="delivery-date-from"
              className="text-xs font-medium text-muted-foreground"
            >
              Due date from
            </label>

            <Input
              id="delivery-date-from"
              type="date"
              value={filters.dateFrom}
              max={filters.dateTo || undefined}
              onChange={(event) =>
                updateFilter(
                  'dateFrom',
                  event.target.value,
                )
              }
              className="bg-card"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="delivery-date-to"
              className="text-xs font-medium text-muted-foreground"
            >
              Due date to
            </label>

            <Input
              id="delivery-date-to"
              type="date"
              value={filters.dateTo}
              min={filters.dateFrom || undefined}
              onChange={(event) =>
                updateFilter(
                  'dateTo',
                  event.target.value,
                )
              }
              className="bg-card"
            />
          </div>
        </div>

        {filters.dateFrom &&
          filters.dateTo &&
          filters.dateFrom > filters.dateTo && (
            <p
              role="alert"
              className="mt-2 text-xs text-destructive"
            >
              End date must not precede start date.
            </p>
          )}
      </div>
    </div>
  )
}