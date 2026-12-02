import { useState } from 'react'

import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  ChevronDown,
  X,
} from 'lucide-react'

import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

import { cn } from '@/lib/utils'

import { JOB_STATUS_LABELS } from '@/config/business'

import { JOB_STATUSES } from '@/types/jobtypes'

import type {
  JobPriority,
  JobStatus,
} from '@/types/jobtypes'

import type { Machine } from '@/types/machinetypes'

import type {
  JobFilters,
  JobQuickFilter,
  JobSortOrder,
} from '../types/jobFilters'

import type { JobCounts } from '../utils/jobFilters'

import JobFilterSelect from './JobFilterSelect'

interface CatalogueItem {
  id: string
  name: string
}

interface JobsToolbarProps {
  filters: JobFilters
  counts: JobCounts

  customers: readonly CatalogueItem[]
  products: readonly CatalogueItem[]
  machines: readonly Machine[]

  activeFilterCount: number

  onFilterChange: <K extends keyof JobFilters>(
    key: K,
    value: JobFilters[K],
  ) => void

  onReset: () => void
}

const tabs: {
  id: JobQuickFilter
  label: string
}[] = [
  { id: 'all', label: 'All jobs' },
  { id: 'active', label: 'Active' },
  { id: 'unassigned', label: 'Unassigned' },
  { id: 'due_today', label: 'Due today' },
  { id: 'ready', label: 'Ready' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'overdue', label: 'Overdue' },
]

export default function JobsToolbar({
  filters,
  counts,
  customers,
  products,
  machines,
  activeFilterCount,
  onFilterChange,
  onReset,
}: JobsToolbarProps) {
  const [showFilters, setShowFilters] = useState(false)

  const invalidDateRange = Boolean(
    filters.dateFrom &&
      filters.dateTo &&
      filters.dateFrom > filters.dateTo,
  )

  return (
    <div>
      <div className="overflow-x-auto border-b px-4">
        <div className="flex min-w-max items-center gap-5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={filters.quickFilter === tab.id}
              onClick={() =>
                onFilterChange('quickFilter', tab.id)
              }
              className={cn(
                'flex items-center gap-2 border-b-2 border-transparent py-4 text-sm font-medium whitespace-nowrap transition-colors',
                'text-muted-foreground hover:text-foreground',
                filters.quickFilter === tab.id &&
                  'border-primary text-foreground',
              )}
            >
              {tab.label}

              <span
                className={cn(
                  'rounded-md bg-muted px-1.5 py-0.5 text-[11px] tabular-nums',
                  filters.quickFilter === tab.id &&
                    'bg-accent text-[#b74a20]',
                )}
              >
                {counts[tab.id]}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            aria-label="Search jobs"
            placeholder="Search job ID, customer, product or machine..."
            value={filters.search}
            onChange={(event) =>
              onFilterChange('search', event.target.value)
            }
            className="h-10 pr-9 pl-9"
          />

          {filters.search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onFilterChange('search', '')}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            aria-expanded={showFilters}
            onClick={() =>
              setShowFilters((previous) => !previous)
            }
            className={cn(
              showFilters && 'border-primary',
            )}
          >
            <SlidersHorizontal className="size-4" />

            Filters

            {activeFilterCount > 0 && (
              <span className="rounded bg-accent px-1.5 py-0.5 text-xs">
                {activeFilterCount}
              </span>
            )}

            <ChevronDown
              className={cn(
                'size-3.5 transition-transform',
                showFilters && 'rotate-180',
              )}
            />
          </Button>

          <select
            aria-label="Sort jobs"
            value={filters.sortBy}
            onChange={(event) =>
              onFilterChange(
                'sortBy',
                event.target.value as JobSortOrder,
              )
            }
            className="h-9 rounded-md border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="due_date">Due date</option>
            <option value="priority">Urgent first</option>
          </select>

          <Button
            variant="ghost"
            onClick={onReset}
            title="Reset all filters"
          >
            <RotateCcw className="size-4" />
            Reset
          </Button>
        </div>
      </div>

      {showFilters && (
        <div className="border-t bg-muted/30 p-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <JobFilterSelect
              label="Job status"
              value={filters.status}
              options={[
                { value: 'all', label: 'All statuses' },
                ...JOB_STATUSES.map((status) => ({
                  value: status,
                  label: JOB_STATUS_LABELS[status],
                })),
              ]}
              onChange={(value) =>
                onFilterChange(
                  'status',
                  value as JobStatus | 'all',
                )
              }
            />

            <JobFilterSelect
              label="Customer"
              value={filters.customerId}
              options={[
                { value: 'all', label: 'All customers' },
                ...customers.map((customer) => ({
                  value: customer.id,
                  label: customer.name,
                })),
              ]}
              onChange={(value) =>
                onFilterChange('customerId', value)
              }
            />

            <JobFilterSelect
              label="Product"
              value={filters.productId}
              options={[
                { value: 'all', label: 'All products' },
                ...products.map((product) => ({
                  value: product.id,
                  label: product.name,
                })),
              ]}
              onChange={(value) =>
                onFilterChange('productId', value)
              }
            />

            <JobFilterSelect
              label="Machine"
              value={filters.machineId}
              options={[
                { value: 'all', label: 'All machines' },
                {
                  value: 'unassigned',
                  label: 'Not assigned',
                },
                ...machines.map((machine) => ({
                  value: machine.id,
                  label: machine.name,
                })),
              ]}
              onChange={(value) =>
                onFilterChange('machineId', value)
              }
            />

            <JobFilterSelect
              label="Priority"
              value={filters.priority}
              options={[
                { value: 'all', label: 'All priorities' },
                { value: 'normal', label: 'Normal' },
                { value: 'urgent', label: 'Urgent' },
              ]}
              onChange={(value) =>
                onFilterChange(
                  'priority',
                  value as JobPriority | 'all',
                )
              }
            />

            <div className="space-y-2">
              <label
                htmlFor="due-date-from"
                className="text-xs font-medium text-muted-foreground"
              >
                Due date from
              </label>

              <Input
                id="due-date-from"
                type="date"
                value={filters.dateFrom}
                max={filters.dateTo || undefined}
                onChange={(event) =>
                  onFilterChange(
                    'dateFrom',
                    event.target.value,
                  )
                }
                className="bg-card"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="due-date-to"
                className="text-xs font-medium text-muted-foreground"
              >
                Due date to
              </label>

              <Input
                id="due-date-to"
                type="date"
                value={filters.dateTo}
                min={filters.dateFrom || undefined}
                onChange={(event) =>
                  onFilterChange(
                    'dateTo',
                    event.target.value,
                  )
                }
                className="bg-card"
              />
            </div>
          </div>

          {invalidDateRange && (
            <p role="alert" className="mt-3 text-xs text-destructive">
              The start date must be before or equal to the end date.
            </p>
          )}
        </div>
      )}
    </div>
  )
}