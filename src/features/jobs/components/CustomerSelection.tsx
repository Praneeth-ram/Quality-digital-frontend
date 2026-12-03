import { useState } from 'react'

import {
  Search,
  UserRound,
  Building2,
  Phone,
  MapPin,
  Check,
  ChevronDown,
  X,
} from 'lucide-react'

import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

import type { Customer } from '@/types/customertypes'
import CustomerQuickCreateDialog from './CustomerQuickCreateDialog'

interface CustomerSelectionProps {
  customers: readonly Customer[]
  value: string
  onChange: (value: string) => void
  error?: string
}

export default function CustomerSelection({
  customers,
  value,
  onChange,
  error,
}: CustomerSelectionProps) {
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState(!value)

  const selectedCustomer = customers.find(
    (customer) => customer.id === value,
  )

  const searchValue = search.trim().toLowerCase()

  const filteredCustomers = customers.filter(
    (customer) =>
      [
        customer.name,
        customer.contactPerson,
        customer.phone,
        customer.email,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(searchValue),
  )

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium">
        Customer

        <span className="ml-1 text-destructive">*</span>
      </label>

      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((previous) => !previous)}
        className={cn(
          'flex w-full items-center gap-3 rounded-lg border bg-background p-3 text-left transition-colors hover:border-primary/50',
          error && 'border-destructive',
        )}
      >
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
          <UserRound className="size-5 text-muted-foreground" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">
            {selectedCustomer?.name ?? 'Select a customer'}
          </p>

          <p className="mt-1 truncate text-xs text-muted-foreground">
            {selectedCustomer?.phone ??
              'Search existing customer records'}
          </p>
        </div>

        <ChevronDown
          className={cn(
            'size-4 text-muted-foreground transition-transform',
            expanded && 'rotate-180',
          )}
        />
      </button>

      {expanded && (
        <div className="overflow-hidden rounded-lg border">
          <div className="relative border-b p-3">
            <Search className="pointer-events-none absolute top-1/2 left-6 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              aria-label="Search customers"
              value={search}
              placeholder="Search name or phone number..."
              onChange={(event) =>
                setSearch(event.target.value)
              }
              className="pr-9 pl-9"
            />

            {search && (
              <button
                type="button"
                aria-label="Clear customer search"
                onClick={() => setSearch('')}
                className="absolute top-1/2 right-6 -translate-y-1/2"
              >
                <X className="size-4 text-muted-foreground" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 border-b bg-muted/20 px-3 py-2.5">
            <p className="text-xs text-muted-foreground">New customer placing this order?</p>
            <CustomerQuickCreateDialog customers={customers} onCreated={(customer) => { onChange(customer.id); setExpanded(false); setSearch('') }} />
          </div>

          <div className="max-h-64 overflow-y-auto">
            {filteredCustomers.length === 0 ? (
              <p className="p-5 text-center text-sm text-muted-foreground">
                No matching customers.
              </p>
            ) : (
              filteredCustomers.map((customer) => (
                <button
                  key={customer.id}
                  type="button"
                  aria-pressed={value === customer.id}
                  onClick={() => {
                    onChange(customer.id)
                    setExpanded(false)
                    setSearch('')
                  }}
                  className={cn(
                    'flex w-full items-center gap-3 border-b p-3 text-left last:border-0 hover:bg-muted/50',
                    value === customer.id && 'bg-accent/50',
                  )}
                >
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                    {customer.type === 'regular' ? (
                      <Building2 className="size-4 text-muted-foreground" />
                    ) : (
                      <UserRound className="size-4 text-muted-foreground" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {customer.name}
                    </p>

                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      {customer.phone}
                    </p>
                  </div>

                  <span className="text-[11px] text-muted-foreground">
                    {customer.type === 'regular'
                      ? 'Regular'
                      : 'One-time'}
                  </span>

                  {value === customer.id && (
                    <Check className="size-4 text-[#267d68]" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {selectedCustomer && (
        <div className="space-y-3 rounded-lg border border-[#c4e1d4] bg-[#e4f2ec]/50 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#267d68]">
              Customer selected
            </p>

            <span className="rounded-md bg-[#e4f2ec] px-2 py-1 text-[11px] font-medium text-[#267d68]">
              {selectedCustomer.type === 'regular'
                ? 'Regular customer'
                : 'One-time customer'}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-2">
              <UserRound className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

              <div>
                <p className="text-[11px] text-muted-foreground">
                  Contact person
                </p>

                <p className="mt-1 text-xs font-medium">
                  {selectedCustomer.contactPerson}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

              <div>
                <p className="text-[11px] text-muted-foreground">
                  Phone
                </p>

                <p className="mt-1 text-xs font-medium">
                  {selectedCustomer.phone}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 sm:col-span-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

              <div>
                <p className="text-[11px] text-muted-foreground">
                  Address
                </p>

                <p className="mt-1 text-xs leading-relaxed">
                  {selectedCustomer.address}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
