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
    <div className="space-y-5">
      <PaymentsHeader
        onRecordPayment={() =>
          setDialog({ open: true })
        }
      />

      <PaymentsOverview metrics={data.metrics} />

      <section className="overflow-hidden rounded-xl border bg-card">
        <div className="border-b bg-muted/20 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => data.setView('payments')}
              className={
                data.view === 'payments'
                  ? 'inline-flex items-center gap-2 rounded-full bg-[#18211f] px-3.5 py-1.5 text-xs font-medium text-white transition-colors'
                  : 'inline-flex items-center gap-2 rounded-full bg-muted/60 px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground'
              }
            >
              <Wallet className="size-3.5" />
              Payment History
              <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[11px] tabular-nums">
                {data.metrics.totalPayments}
              </span>
            </button>

            <button
              type="button"
              onClick={() => data.setView('outstanding')}
              className={
                data.view === 'outstanding'
                  ? 'inline-flex items-center gap-2 rounded-full bg-[#18211f] px-3.5 py-1.5 text-xs font-medium text-white transition-colors'
                  : 'inline-flex items-center gap-2 rounded-full bg-muted/60 px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground'
              }
            >
              <ReceiptText className="size-3.5" />
              Outstanding Dues
              <span
                className={
                  data.view === 'outstanding'
                    ? 'rounded-full bg-white/15 px-1.5 py-0.5 text-[11px] tabular-nums'
                    : data.metrics.outstandingInvoiceCount > 0
                      ? 'rounded-full bg-[#fff3db] px-1.5 py-0.5 text-[11px] font-medium text-[#b45309] tabular-nums'
                      : 'rounded-full bg-muted px-1.5 py-0.5 text-[11px] tabular-nums'
                }
              >
                {data.metrics.outstandingInvoiceCount}
              </span>
            </button>
          </div>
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

        <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
          <p className="text-xs text-muted-foreground tabular-nums">
            {data.totalRows} records · Page {data.page} of {data.totalPages}
          </p>

          <div className="flex items-center gap-1.5">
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

            {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => data.setPage(pageNum)}
                className={
                  pageNum === data.page
                    ? 'flex size-8 items-center justify-center rounded-md bg-[#18211f] text-xs font-medium text-white tabular-nums'
                    : 'flex size-8 items-center justify-center rounded-md border text-xs font-medium text-muted-foreground tabular-nums hover:bg-muted'
                }
              >
                {pageNum}
              </button>
            ))}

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