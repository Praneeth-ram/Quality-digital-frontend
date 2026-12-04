import { useState } from 'react'

import { Navigate } from 'react-router-dom'

import {
  ChevronLeft,
  ChevronRight,
  Wallet,
  ReceiptText,
  ArrowDownLeft,
} from 'lucide-react'

import { Button } from '@/components/ui/button'

import {
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'

import { usePayments } from '../hooks/usePayments'

import type {
  PaymentView,
} from '../hooks/usePayments'

import PaymentsHeader from '../components/PaymentsHeader'
import PaymentsOverview from '../components/PaymentsOverview'
import PaymentsToolbar from '../components/PaymentsToolbar'
import PaymentsTable from '../components/PaymentsTable'
import OutstandingInvoicesTable from '../components/OutstandingInvoicesTable'
import RecordPaymentDialog from '../components/RecordPaymentDialog'
import PaymentDetailsSheet from '../components/PaymentDetailsSheet'

import { formatCurrency } from '@/lib/formatters'

interface PaymentDialogState {
  open: boolean
  customerId?: string
  invoiceId?: string
}

export default function PaymentsPage() {
  const data = usePayments()

  const [dialog, setDialog] =
    useState<PaymentDialogState>({
      open: false,
    })

  if (!data.isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!data.canAccess) {
    return <Navigate to="/unauthorized" replace />
  }

  return (
    <div className="space-y-6">
      <PaymentsHeader
        onRecordPayment={() =>
          setDialog({ open: true })
        }
      />

      <section className="relative isolate overflow-hidden rounded-xl bg-[#18211f] p-6 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 -z-10 size-72 rounded-full border-[36px] border-white/5"
        />

        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-widest text-[#8fd5b9] uppercase">
              <ArrowDownLeft className="size-4" />
              Receivables overview
            </div>

            <h2 className="text-xl font-semibold">
              Keep every payment accounted for.
            </h2>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-white/60">
              Track incoming receipts, settle invoices
              and maintain accurate customer balances.
            </p>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-white/10 bg-white/5 p-4">
                <p className="text-xs text-white/60">
                  Monthly collections
                </p>

                <p className="mt-3 text-xl font-bold text-[#8fd5b9] tabular-nums">
                  {formatCurrency(
                    data.metrics.receivedThisMonth,
                  )}
                </p>
              </div>

              <div className="rounded-lg border border-white/10 bg-white/5 p-4">
                <p className="text-xs text-white/60">
                  Pending collections
                </p>

                <p className="mt-3 text-xl font-bold text-[#f5bc7e] tabular-nums">
                  {formatCurrency(
                    data.metrics.outstanding,
                  )}
                </p>
              </div>
            </div>

            {(() => {
              const total = data.metrics.receivedThisMonth + data.metrics.outstanding
              const pct = total > 0 ? Math.round((data.metrics.receivedThisMonth / total) * 100) : 100
              return (
                <div className="rounded-lg border border-white/10 bg-white/5 px-4 py-2.5">
                  <div className="flex items-center justify-between text-[11px] text-white/70">
                    <span>Collection ratio</span>
                    <span className="font-semibold text-[#8fd5b9] tabular-nums">{pct}% collected</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-[#267d68] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })()}
          </div>
        </div>
      </section>

      <PaymentsOverview metrics={data.metrics} />

      <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="border-b bg-muted/20 p-4">
          <Tabs
            value={data.view}
            onValueChange={(value) =>
              data.setView(value as PaymentView)
            }
          >
            <TabsList>
              <TabsTrigger value="payments">
                <Wallet className="size-4" />

                Payment history

                <span className="ml-1.5 rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
                  {data.metrics.totalPayments}
                </span>
              </TabsTrigger>

              <TabsTrigger value="outstanding">
                <ReceiptText className="size-4" />

                Outstanding dues

                <span
                  className={
                    data.metrics.outstandingInvoiceCount > 0
                      ? 'ml-1.5 rounded-full bg-[#fff3db] px-1.5 py-0.5 text-[11px] font-semibold text-[#b45309] tabular-nums'
                      : 'ml-1.5 rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums'
                  }
                >
                  {data.metrics.outstandingInvoiceCount}
                </span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <PaymentsToolbar
          view={data.view}
          customers={data.customers}
          search={data.search}
          setSearch={data.setSearch}
          customerId={data.customerId}
          setCustomerId={data.setCustomerId}
          method={data.method}
          setMethod={data.setMethod}
          dateFrom={data.dateFrom}
          setDateFrom={data.setDateFrom}
          dateTo={data.dateTo}
          setDateTo={data.setDateTo}
          resetFilters={data.resetFilters}
        />

        {data.view === 'payments' ? (
          <PaymentsTable
            payments={data.filteredPayments}
            allocations={data.allocations}
            customerMap={data.customerMap}
            onView={data.setSelectedPaymentId}
          />
        ) : (
          <OutstandingInvoicesTable
            invoices={data.outstandingInvoices}
            customerMap={data.customerMap}
            onRecordPayment={(
              customerId,
              invoiceId,
            ) =>
              setDialog({
                open: true,
                customerId,
                invoiceId,
              })
            }
          />
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t p-4">
          <p className="text-xs text-muted-foreground">
            {data.totalRows} records · Page{' '}
            {data.page} of {data.totalPages}
          </p>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={data.page <= 1}
              onClick={() =>
                data.setPage(data.page - 1)
              }
            >
              <ChevronLeft className="size-4" />
              Previous
            </Button>

            <Button
              variant="outline"
              size="sm"
              disabled={data.page >= data.totalPages}
              onClick={() =>
                data.setPage(data.page + 1)
              }
            >
              Next
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      </section>

      <RecordPaymentDialog
        open={dialog.open}
        initialCustomerId={dialog.customerId}
        initialInvoiceId={dialog.invoiceId}
        onOpenChange={(open) =>
          setDialog((current) => ({
            ...current,
            open,
          }))
        }
      />

      <PaymentDetailsSheet
        payment={data.selectedPayment}
        onClose={() =>
          data.setSelectedPaymentId(null)
        }
      />
    </div>
  )
}