import {
  Search,
  RotateCcw,
} from 'lucide-react'

import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

import JobFilterSelect from '@/features/jobs/components/JobFilterSelect'

import {
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABELS,
} from '../config/payments'

import type { usePayments } from '../hooks/usePayments'

import type {
  PaymentMethodFilter,
} from '../hooks/usePayments'

type PaymentsToolbarProps = Pick<
  ReturnType<typeof usePayments>,
  | 'view'
  | 'customers'
  | 'search'
  | 'setSearch'
  | 'customerId'
  | 'setCustomerId'
  | 'method'
  | 'setMethod'
  | 'dateFrom'
  | 'setDateFrom'
  | 'dateTo'
  | 'setDateTo'
  | 'resetFilters'
>

export default function PaymentsToolbar(
  props: PaymentsToolbarProps,
) {
  return (
    <div className="space-y-4 border-b p-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            value={props.search}
            onChange={(event) =>
              props.setSearch(event.target.value)
            }
            placeholder={
              props.view === 'payments'
                ? 'Search payments or customers...'
                : 'Search invoices or customers...'
            }
            className="pl-9"
          />
        </div>

        <JobFilterSelect
          label="Customer"
          value={props.customerId}
          options={[
            {
              value: 'all',
              label: 'All customers',
            },
            ...props.customers.map((customer) => ({
              value: customer.id,
              label: customer.name,
            })),
          ]}
          onChange={props.setCustomerId}
        />

        {props.view === 'payments' && (
          <JobFilterSelect
            label="Payment method"
            value={props.method}
            options={[
              {
                value: 'all',
                label: 'All methods',
              },
              ...PAYMENT_METHODS.map((method) => ({
                value: method,
                label: PAYMENT_METHOD_LABELS[method],
              })),
            ]}
            onChange={(value) =>
              props.setMethod(
                value as PaymentMethodFilter,
              )
            }
          />
        )}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1.5">
          <label
            htmlFor="payments-date-from"
            className="text-xs font-medium text-muted-foreground"
          >
            From date
          </label>

          <Input
            id="payments-date-from"
            type="date"
            value={props.dateFrom}
            max={props.dateTo || undefined}
            onChange={(event) =>
              props.setDateFrom(event.target.value)
            }
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="payments-date-to"
            className="text-xs font-medium text-muted-foreground"
          >
            To date
          </label>

          <Input
            id="payments-date-to"
            type="date"
            value={props.dateTo}
            min={props.dateFrom || undefined}
            onChange={(event) =>
              props.setDateTo(event.target.value)
            }
          />
        </div>

        <Button
          variant="outline"
          onClick={props.resetFilters}
        >
          <RotateCcw className="size-3.5" />
          Reset filters
        </Button>
      </div>
    </div>
  )
}