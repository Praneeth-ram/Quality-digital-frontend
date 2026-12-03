import { useState } from 'react'

import {
  Wallet,
  ReceiptText,
  UserRound,
  CalendarDays,
  ArrowRight,
} from 'lucide-react'

import { toast } from 'sonner'

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import { useFinanceStore } from '@/stores/financeStore'
import { useCustomerStore } from '@/stores/customerStore'

import {
  formatCurrency,
  formatDate,
} from '@/lib/formatters'

import {
  PAYMENT_METHOD_LABELS,
} from '../config/payments'

import {
  getOutstandingInvoices,
  getPaymentAllocationSummary,
  sumMoney,
} from '../utils/paymentMetrics'

import type {
  Payment,
} from '@/types/financetypes'

function PaymentDetails({
  payment,
}: {
  payment: Payment
}) {
  const invoices = useFinanceStore(
    (state) => state.invoices,
  )

  const allocations = useFinanceStore(
    (state) => state.allocations,
  )

  const allocatePayment = useFinanceStore(
    (state) => state.allocatePayment,
  )

  const customer = useCustomerStore(
    (state) =>
      state.customers.find(
        (item) => item.id === payment.customerId,
      ),
  )

  const [requested, setRequested] = useState<
    Record<string, number>
  >({})

  const [error, setError] = useState('')

  const summary = getPaymentAllocationSummary(
    payment,
    allocations,
  )

  const paymentAllocations = allocations.filter(
    (allocation) =>
      allocation.paymentId === payment.id,
  )

  const outstandingInvoices =
    getOutstandingInvoices(
      invoices,
      allocations,
    ).filter(
      (item) =>
        item.invoice.customerId === payment.customerId,
    )

  const requestedAllocations = Object.entries(
    requested,
  )
    .filter(([, amount]) => amount > 0)
    .map(([invoiceId, amount]) => ({
      invoiceId,
      amount,
    }))

  const requestedTotal = sumMoney(
    requestedAllocations.map((item) => item.amount),
  )

  function handleAllocate() {
    try {
      setError('')

      allocatePayment(
        payment.id,
        requestedAllocations,
      )

      setRequested({})

      toast.success(
        'Payment balance allocated successfully.',
      )
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to allocate payment.',
      )
    }
  }

  return (
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:p-5">
      <section className="rounded-xl bg-[#18211f] p-4 text-white">
        <Wallet className="mb-3 size-5 text-[#8fd5b9]" />

        <p className="text-xs text-white/60">
          Payment received
        </p>

        <p className="mt-1 text-3xl font-bold">
          {formatCurrency(payment.amount)}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/15 pt-3">
          <div>
            <p className="text-xs text-white/60">
              Allocated
            </p>

            <p className="mt-1 font-semibold">
              {formatCurrency(
                summary.allocatedAmount,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-white/60">
              Available balance
            </p>

            <p className="mt-1 font-semibold text-[#8fd5b9]">
              {formatCurrency(
                summary.unallocatedAmount,
              )}
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3 rounded-xl border bg-card p-4">
        <div className="flex items-center gap-3">
          <UserRound className="size-5 text-muted-foreground" />

          <div>
            <p className="text-xs text-muted-foreground">
              Customer
            </p>

            <p className="font-semibold">
              {customer?.name ?? 'Unknown customer'}
            </p>

            <p className="text-xs text-muted-foreground">
              {customer?.phone}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-t pt-3">
          <div>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarDays className="size-3.5" />
              Received date
            </p>

            <p className="mt-1 text-sm font-medium">
              {formatDate(payment.receivedAt)}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">
              Payment method
            </p>

            <p className="mt-1 text-sm font-medium">
              {PAYMENT_METHOD_LABELS[payment.method]}
            </p>
          </div>

          <div className="col-span-2">
            <p className="text-xs text-muted-foreground">
              Payment ID
            </p>

            <p className="mt-1 font-mono text-xs break-all">
              {payment.id}
            </p>
          </div>

          <div className="col-span-2">
            <p className="text-xs text-muted-foreground">
              Reference
            </p>

            <p className="mt-1 text-sm">
              {payment.reference || 'Not provided'}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border bg-card">
        <div className="flex items-center gap-2 border-b px-4 py-3">
          <ReceiptText className="size-4 text-primary" />

          <h3 className="text-sm font-semibold">
            Invoice allocations
          </h3>
        </div>

        <div className="divide-y">
          {paymentAllocations.length === 0 && (
            <p className="p-5 text-center text-xs text-muted-foreground">
              No invoice allocations recorded.
            </p>
          )}

          {paymentAllocations.map((allocation) => {
            const invoice = invoices.find(
              (item) =>
                item.id === allocation.invoiceId,
            )

            return (
              <div
                key={allocation.id}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div>
                  <p className="font-mono text-xs font-semibold">
                    {invoice?.invoiceNumber ??
                      allocation.invoiceId}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Allocated receipt
                  </p>
                </div>

                <p className="text-sm font-semibold text-[#267d68]">
                  {formatCurrency(allocation.amount)}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {summary.unallocatedAmount > 0 && (
        <section className="space-y-4 rounded-xl border bg-card p-4">
          <div>
            <h3 className="font-semibold">
              Allocate remaining balance
            </h3>

            <p className="mt-1 text-xs text-muted-foreground">
              Apply available payment credit to
              outstanding invoices.
            </p>
          </div>

          {outstandingInvoices.length === 0 && (
            <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
              No outstanding invoices for this customer.
            </p>
          )}

          {outstandingInvoices.map((item) => (
            <div
              key={item.invoice.id}
              className="flex items-center justify-between gap-3 border-b pb-3"
            >
              <div>
                <p className="font-mono text-xs font-semibold">
                  {item.invoice.invoiceNumber}
                </p>

                <p className="mt-1 text-xs text-[#b45309]">
                  Due:{' '}
                  {formatCurrency(
                    item.outstandingAmount,
                  )}
                </p>
              </div>

              <Input
                aria-label={`Allocation for ${item.invoice.invoiceNumber}`}
                type="number"
                min="0"
                step="0.01"
                max={item.outstandingAmount}
                className="w-28 text-right"
                placeholder="0.00"
                value={
                  requested[item.invoice.id] || ''
                }
                onChange={(event) => {
                  const amount = Number(
                    event.target.value,
                  )

                  setRequested((current) => ({
                    ...current,
                    [item.invoice.id]: amount,
                  }))

                  setError('')
                }}
              />
            </div>
          ))}

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Total allocation
            </span>

            <span className="font-semibold">
              {formatCurrency(requestedTotal)}
            </span>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-[#feecec] p-3 text-xs text-[#b91c1c]"
            >
              {error}
            </p>
          )}

          <Button
            className="w-full"
            disabled={
              requestedTotal <= 0 ||
              requestedTotal >
                summary.unallocatedAmount
            }
            onClick={handleAllocate}
          >
            Allocate payment
            <ArrowRight className="size-4" />
          </Button>
        </section>
      )}
    </div>
  )
}

export default function PaymentDetailsSheet({
  payment,
  onClose,
}: {
  payment: Payment | null
  onClose: () => void
}) {
  return (
    <Sheet
      open={payment !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent
        side="right"
        variant="modal"
        className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0"
      >
        <SheetHeader className="shrink-0 border-b bg-card px-5 py-4 pr-12">
          <SheetTitle>Payment details</SheetTitle>

          <SheetDescription>
            Receipt information and invoice allocation
            history.
          </SheetDescription>
        </SheetHeader>

        {payment && (
          <PaymentDetails
            key={payment.id}
            payment={payment}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}
