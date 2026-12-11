import {
  Search,
  Tags,
  Layers3,
  ClipboardList,
  History,
  X,
  RotateCcw,
} from 'lucide-react'

import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

import type { PricingView } from '../types/pricingtypes'

interface PricingToolbarProps {
  view: PricingView
  onViewChange: (view: PricingView) => void
  search: string
  onSearchChange: (value: string) => void
  resultCount: number
  onReset: () => void
}

const tabs = [
  {
    value: 'jobs' as const,
    label: 'Job pricing',
    icon: ClipboardList,
  },
  {
    value: 'products' as const,
    label: 'Product rates',
    icon: Tags,
  },
  {
    value: 'finishing' as const,
    label: 'Finishing rates',
    icon: Layers3,
  },
  {
    value: 'history' as const,
    label: 'Audit history',
    icon: History,
  },
]

export default function PricingToolbar({
  view,
  onViewChange,
  search,
  onSearchChange,
  resultCount,
  onReset,
}: PricingToolbarProps) {
  return (
    <section className="rounded-xl border bg-card shadow-sm">
      <div className="flex gap-1 overflow-x-auto border-b px-3">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => onViewChange(tab.value)}
            aria-pressed={view === tab.value}
            className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-4 text-sm font-medium transition-colors ${
              view === tab.value
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <tab.icon className="size-4" />

            {tab.label}
          </button>
        ))}
      </div>

      {view === 'jobs' && (
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              aria-label="Search job pricing"
              placeholder="Search job, customer or product..."
              value={search}
              onChange={(event) =>
                onSearchChange(event.target.value)
              }
              className="pl-9 pr-10"
            />

            {search && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Clear search"
                onClick={() => onSearchChange('')}
                className="absolute right-0 top-0"
              >
                <X className="size-4" />
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2"><p className="text-xs text-muted-foreground">
            {resultCount} matching jobs
          </p><Button variant="ghost" size="sm" onClick={onReset}><RotateCcw className="size-4" /> Reset</Button></div>
        </div>
      )}
    </section>
  )
}
