import {
  Building2,
  UserRound,
  Eye,
  Pencil,
  UsersRound,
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

import EmptyState from '@/components/shared/EmptyState'

import CustomerTypeBadge from './CustomerTypeBadge'

import { formatDate } from '@/lib/formatters'

import type { Customer } from '@/types/customertypes'

interface CustomersTableProps {
  customers: readonly Customer[]
  jobCounts: Record<string, number>
  onView: (customerId: string) => void
  onEdit: (customer: Customer) => void
}

export default function CustomersTable({
  customers,
  jobCounts,
  onView,
  onEdit,
}: CustomersTableProps) {
  if (customers.length === 0) {
    return (
      <div className="p-8">
        <EmptyState
          icon={UsersRound}
          title="No customers found"
          description="No customer records match the selected filters."
        />
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="pl-4">
              Customer
            </TableHead>

            <TableHead>Contact</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Billing preference</TableHead>
            <TableHead>Total jobs</TableHead>
            <TableHead>Customer since</TableHead>

            <TableHead className="pr-4 text-right">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {customers.map((customer) => {
            const Icon = customer.type === 'regular'
              ? Building2
              : UserRound

            return (
              <TableRow key={customer.id}>
                <TableCell className="min-w-[230px] py-3.5 pl-4">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-5" />
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => onView(customer.id)}
                        className="text-left text-sm font-semibold hover:text-primary"
                      >
                        {customer.name}
                      </button>

                      <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                        {customer.id}
                      </p>
                    </div>
                  </div>
                </TableCell>

                <TableCell className="min-w-[180px] py-3.5">
                  <p className="text-sm font-medium">
                    {customer.contactPerson}
                  </p>

                  <a
                    href={`tel:${customer.phone}`}
                    className="mt-1 block text-xs text-muted-foreground hover:text-primary"
                  >
                    {customer.phone}
                  </a>

                  {customer.email && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {customer.email}
                    </p>
                  )}
                </TableCell>

                <TableCell className="py-3.5">
                  <CustomerTypeBadge type={customer.type} />
                </TableCell>

                <TableCell>
                  {customer.periodicBilling ? (
                    <span className="rounded-md bg-[#fff3db] px-2 py-1 text-[11px] font-medium text-[#b45309]">
                      Periodic
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      Standard
                    </span>
                  )}
                </TableCell>

                <TableCell>
                  <span className="font-semibold tabular-nums">
                    {jobCounts[customer.id] ?? 0}
                  </span>
                </TableCell>

                <TableCell className="text-xs text-muted-foreground">
                  {formatDate(customer.createdAt)}
                </TableCell>

                <TableCell className="pr-4">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={`View ${customer.name}`}
                      onClick={() => onView(customer.id)}
                    >
                      <Eye className="size-4" />
                    </Button>

                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={`Edit ${customer.name}`}
                      onClick={() => onEdit(customer)}
                    >
                      <Pencil className="size-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
