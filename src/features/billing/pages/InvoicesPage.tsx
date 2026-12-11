import { useState } from 'react'

import { Navigate } from 'react-router-dom'

import {
  Receipt,
  Plus,
  LockKeyhole,
  Search,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  SlidersHorizontal,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { useBilling } from '../hooks/useBilling'

import BillingOverview from '../components/BillingOverview'
import InvoiceTable from '../components/InvoiceTable'
import CreateInvoiceDialog from '../components/CreateInvoiceDialog'
import InvoiceDetailsSheet from '../components/InvoiceDetailsSheet'

import type {
  InvoiceFilter,
} from '../types/billingtypes'

import type {
  InvoiceType,
  BillingType,
} from '@/types/financetypes'

export default function InvoicesPage() {
  const billing = useBilling()

  const [selectedId, setSelectedId] =
    useState<string | null>(null)

  const [editingId, setEditingId] =
    useState<string | null>(null)

  const [createOpen, setCreateOpen] =
    useState(false)

  const [filtersOpen, setFiltersOpen] = useState(false)

  const selectedInvoice = billing.invoices.find(
    (invoice) => invoice.id === selectedId,
  )

  const editingInvoice = billing.invoices.find(
    (invoice) => invoice.id === editingId,
  )

  function openCreate() {
    setEditingId(null)
    setSelectedId(null)
    setCreateOpen(true)
  }

  function openEdit(invoiceId: string) {
    setSelectedId(null)
    setEditingId(invoiceId)
    setCreateOpen(true)
  }

  function closeCreate() {
    setCreateOpen(false)
    setEditingId(null)
  }

  if (
    !billing.isAuthenticated ||
    !billing.user
  ) {
    return <Navigate to="/login" replace />
  }

  if (!billing.canAccess) {
    return (
      <Navigate to="/unauthorized" replace />
    )
  }

  if (!billing.initialized) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-muted-foreground">
        <LoaderCircle className="size-5 animate-spin" />
        Loading billing workspace...
      </div>
    )
  }

  return (
    <main className="min-w-0 space-y-6 pb-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Receipt className="size-6 text-primary" />

            <h1 className="text-3xl font-bold tracking-tight">
              Billing & Invoicing
            </h1>
          </div>

          <p className="mt-2 text-sm text-muted-foreground">
            Manage individual, consolidated and
            periodic customer invoices.
          </p>
        </div>

        <Button onClick={openCreate}>
          <Plus className="size-4" />
          Create invoice
        </Button>
      </header>

      <BillingOverview
        metrics={billing.metrics}
        filter={billing.filter}
        onFilterChange={billing.setFilter}
      />

      <section className="space-y-4 rounded-xl border bg-card p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5 border-b pb-3">
          {(
            [
              ['all', 'All'],
              ['draft', 'Drafts'],
              ['issued', 'Issued'],
              ['unpaid', 'Unpaid'],
              ['partial', 'Partially paid'],
              ['paid', 'Paid'],
            ] as const
          ).map(([value, label]) => {
            const active = billing.filter === value
            return (
              <button
                key={value}
                type="button"
                onClick={() => billing.setFilter(value)}
                className={
                  active
                    ? 'rounded-full bg-[#18211f] px-3 py-1 text-xs font-medium text-white transition-colors'
                    : 'rounded-full bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground'
                }
              >
                {label}
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              aria-label="Search invoices"
              placeholder="Search by invoice no., customer, job or GSTIN..."
              value={billing.search}
              onChange={(event) =>
                billing.setSearch(
                  event.target.value,
                )
              }
              className="pl-9"
            />
          </div>

          <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setFiltersOpen((open) => !open)}>
            <SlidersHorizontal className="size-3.5" />
            Filters
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={
              !billing.search &&
              billing.filter === 'all' &&
              billing.invoiceType === 'all' &&
              billing.billingType === 'all'
            }
            onClick={billing.resetFilters}
          >
            <RotateCcw className="size-3.5" />
            Reset filters
          </Button>
          </div>
        </div>

        {filtersOpen && <div className="grid gap-3 border-t pt-4 sm:grid-cols-2 xl:grid-cols-5">
          <div className="space-y-2">
            <Label>Status</Label>

            <Select
              value={billing.filter}
              onValueChange={(value) =>
                billing.setFilter(
                  value as InvoiceFilter,
                )
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">
                  All invoices
                </SelectItem>

                <SelectItem value="draft">
                  Draft
                </SelectItem>

                <SelectItem value="issued">
                  Issued
                </SelectItem>

                <SelectItem value="paid">
                  Paid
                </SelectItem>

                <SelectItem value="partial">
                  Partially paid
                </SelectItem>

                <SelectItem value="unpaid">
                  Unpaid
                </SelectItem>

                <SelectItem value="cancelled">
                  Cancelled
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Invoice type</Label>

            <Select
              value={billing.invoiceType}
              onValueChange={(value) =>
                billing.setInvoiceType(
                  value as InvoiceType | 'all',
                )
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">
                  All types
                </SelectItem>

                <SelectItem value="gst">
                  GST
                </SelectItem>

                <SelectItem value="non_gst">
                  Non-GST
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Billing method</Label>

            <Select
              value={billing.billingType}
              onValueChange={(value) =>
                billing.setBillingType(
                  value as BillingType | 'all',
                )
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">
                  All methods
                </SelectItem>

                <SelectItem value="individual">
                  Individual
                </SelectItem>

                <SelectItem value="daily">
                  Daily consolidated
                </SelectItem>

                <SelectItem value="periodic">
                  Periodic
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="invoice-date-from">
              From date
            </Label>

            <Input
              id="invoice-date-from"
              type="date"
              value={billing.dateFrom}
              max={billing.dateTo || undefined}
              onChange={(event) =>
                billing.setDateFrom(
                  event.target.value,
                )
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="invoice-date-to">
              To date
            </Label>

            <Input
              id="invoice-date-to"
              type="date"
              value={billing.dateTo}
              min={billing.dateFrom || undefined}
              onChange={(event) =>
                billing.setDateTo(
                  event.target.value,
                )
              }
            />
          </div>
        </div>}

        <p className="text-xs text-muted-foreground">
          {billing.filteredRows.length} matching invoices
        </p>
      </section>

      <InvoiceTable
        rows={billing.paginatedRows}
        onView={setSelectedId}
        onEdit={openEdit}
      />

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
        <p className="text-xs text-muted-foreground">
          Page {billing.page} of {billing.totalPages}
          {' · '}
          {billing.filteredRows.length} invoices
        </p>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={billing.page <= 1}
            onClick={() =>
              billing.setPage(
                billing.page - 1,
              )
            }
          >
            <ChevronLeft className="size-4" />
            Previous
          </Button>

          <Button
            variant="outline"
            size="sm"
            disabled={
              billing.page >= billing.totalPages
            }
            onClick={() =>
              billing.setPage(
                billing.page + 1,
              )
            }
          >
            Next
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </section>

      {createOpen && (
        <CreateInvoiceDialog
          key={editingId ?? 'new-invoice'}
          existing={editingInvoice}
          onClose={closeCreate}
          onSaved={(invoice) => {
            closeCreate()
            setSelectedId(invoice.id)
          }}
        />
      )}

      {selectedInvoice && (
        <InvoiceDetailsSheet
          key={selectedInvoice.id}
          invoice={selectedInvoice}
          onClose={() => setSelectedId(null)}
          onEdit={() =>
            openEdit(selectedInvoice.id)
          }
        />
      )}

      <footer className="flex items-center gap-2 text-xs text-muted-foreground">
        <LockKeyhole className="size-3.5" />

        Financial information is restricted to
        the shop owner.
      </footer>
    </main>
  )
}
