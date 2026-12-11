import { useState } from 'react'

import {
  Navigate,
  useNavigate,
} from 'react-router-dom'

import {
  UsersRound,
  UserRoundPlus,
  Search,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import JobFilterSelect from '@/features/jobs/components/JobFilterSelect'

import CustomerOverview from '../components/CustomerOverview'
import CustomersTable from '../components/CustomersTable'
import CustomerFormDialog from '../components/CustomerFormDialog'

import {
  useCustomers,
  type CustomerFilter,
} from '../hooks/useCustomers'

import type { Customer } from '@/types/customertypes'

export default function CustomersPage() {
  const navigate = useNavigate()

  const {
    user,
    canManage,
    metrics,
    jobCounts,
    search,
    filter,
    setSearch,
    setFilter,
    resetFilters,
    filteredCustomers,
    paginatedCustomers,
    page,
    pageSize,
    totalPages,
    setPage,
  } = useCustomers()

  const [showCreate, setShowCreate] = useState(false)

  const [editingCustomer, setEditingCustomer] =
    useState<Customer | null>(null)

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!canManage) {
    return <Navigate to="/unauthorized" replace />
  }

  return (
    <main className="min-w-0 space-y-6 pb-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <UsersRound className="size-4 text-primary" />

            <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Business management
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            Customer Management
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage customer relationships, contact details and job history.
          </p>
        </div>

        <Button onClick={() => setShowCreate(true)}>
          <UserRoundPlus className="size-4" />
          Add customer
        </Button>
      </header>

      <CustomerOverview
        metrics={metrics}
        selected={filter}
        onSelect={setFilter}
      />

      <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="border-b p-5">
          <div className="mb-5">
            <h2 className="text-xl font-semibold tracking-tight">
              Customer directory
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {filteredCustomers.length} customer records
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                aria-label="Search customers"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search customer, contact, phone or GSTIN..."
                className="h-11 pl-10"
              />
            </div>

            <div className="lg:w-48">
              <JobFilterSelect
                label="Customer type"
                value={filter}
                onChange={(value) =>
                  setFilter(value as CustomerFilter)
                }
                options={[
                  {
                    value: 'all',
                    label: 'All customers',
                  },
                  {
                    value: 'regular',
                    label: 'Regular',
                  },
                  {
                    value: 'one_time',
                    label: 'One-time',
                  },
                  {
                    value: 'periodic',
                    label: 'Periodic billing',
                  },
                ]}
              />
            </div>

            <Button
              variant="outline"
              disabled={!search && filter === 'all'}
              onClick={resetFilters}
            >
              <RotateCcw className="size-4" />
              Reset
            </Button>
          </div>
        </div>

        <CustomersTable
          customers={paginatedCustomers}
          jobCounts={jobCounts}
          onView={(customerId) =>
            navigate(`/customers/${customerId}`)
          }
          onEdit={setEditingCustomer}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
          <p className="text-xs text-muted-foreground">
            Showing{' '}
            {filteredCustomers.length === 0
              ? 0
              : (page - 1) * pageSize + 1}
            {'–'}
            {Math.min(
              page * pageSize,
              filteredCustomers.length,
            )}
            {' of '}
            {filteredCustomers.length} customers
          </p>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label="Previous page"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeft className="size-4" />
            </Button>

            <span className="px-2 text-xs font-medium">
              Page {page} of {totalPages}
            </span>

            <Button
              variant="outline"
              size="icon"
              aria-label="Next page"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      </section>

      {showCreate && (
        <CustomerFormDialog
          onClose={() => setShowCreate(false)}
        />
      )}

      {editingCustomer && (
        <CustomerFormDialog
          key={editingCustomer.id}
          customer={editingCustomer}
          onClose={() => setEditingCustomer(null)}
        />
      )}
    </main>
  )
}
