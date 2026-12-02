import {
  useMemo,
  useState,
} from 'react'

import {
  Wallet,
  ReceiptText,
  AlertCircle,
} from 'lucide-react'

import { toast } from 'sonner'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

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

import { useFinanceStore } from '@/stores/financeStore'
import { useCustomerStore } from '@/stores/customerStore'

import {
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABELS,
} from '../config/payments'

import {
  getPaymentDefaults,
  paymentSchema,
  type RecordPaymentInput,
} from '../schemas/payment.schema'

import {
  getOutstandingInvoices,
  sumMoney,
  toPaise,
} from '../utils/paymentMetrics'

import { formatCurrency } from '@/lib/formatters'
import { getBusinessDateKey } from '@/lib/businessDates'

interface RecordPaymentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialCustomerId?: string
  initialInvoiceId?: string
}

function RecordPaymentForm({
  onOpenChange,
  initialCustomerId,
  initialInvoiceId,
}: Omit<RecordPaymentDialogProps, 'open'>) {
  const invoices = useFinanceStore(
    (state) => state.invoices,
  )

  const allocations = useFinanceStore(
    (state) => state.allocations,
  )

  const recordPayment = useFinanceStore(
    (state) => state.recordPayment,
  )

  const customers = useCustomerStore(
    (state) => state.customers,
  )

  const [values, setValues] =
    useState<RecordPaymentInput>(() => {
      const defaults = getPaymentDefaults()

      const initialInvoice =
        getOutstandingInvoices(
          invoices,
          allocations,
        ).find(
          (item) =>
            item.invoice.id === initialInvoiceId &&
            item.invoice.customerId ===
              initialCustomerId,
        )

      return {
        ...defaults,
        customerId: initialCustomerId ?? '',
        amount:
          initialInvoice?.outstandingAmount ?? 0,

        allocations: initialInvoice
          ? [
              {
                invoiceId: initialInvoice.invoice.id,
                amount:
                  initialInvoice.outstandingAmount,
              },
            ]
          : [],
      }
    })

  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const customerInvoices = useMemo(
    () =>
      getOutstandingInvoices(
        invoices,
        allocations,
      ).filter(
        (item) =>
          item.invoice.customerId ===
          values.customerId,
      ),
    [invoices, allocations, values.customerId],
  )

  const allocatedAmount = sumMoney(
    values.allocations.map(
      (allocation) => allocation.amount,
    ),
  )

  const remainingAmount =
    (toPaise(values.amount) -
      toPaise(allocatedAmount)) / 100

  function updateValue<
    K extends keyof RecordPaymentInput,
  >(
    key: K,
    value: RecordPaymentInput[K],
  ) {
    setValues((current) => ({
      ...current,
      [key]: value,
    }))

    setError('')
  }

  function updateAllocation(
    invoiceId: string,
    amount: number,
  ) {
    setValues((current) => ({
      ...current,

      allocations: [
        ...current.allocations.filter(
          (item) => item.invoiceId !== invoiceId,
        ),

        ...(amount > 0
          ? [{ invoiceId, amount }]
          : []),
      ],
    }))

    setError('')
  }

  function autoAllocate() {
    let remainingPaise = toPaise(values.amount)

    const next: RecordPaymentInput['allocations'] = []

    for (const item of customerInvoices) {
      if (remainingPaise <= 0) break

      const amountPaise = Math.min(
        remainingPaise,
        toPaise(item.outstandingAmount),
      )

      if (amountPaise > 0) {
        next.push({
          invoiceId: item.invoice.id,
          amount: amountPaise / 100,
        })

        remainingPaise -= amountPaise
      }
    }

    updateValue('allocations', next)
  }

  function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    if (saving) return

    setError('')

    const parsed = paymentSchema.safeParse(values)

    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ??
          'Invalid payment information.',
      )

      return
    }

    try {
      setSaving(true)

      recordPayment(parsed.data)

      toast.success('Payment recorded successfully.')

      onOpenChange(false)
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to record payment.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="min-h-0 space-y-5"
    >
      <div className="space-y-2">
        <Label>Customer *</Label>

        <Select
          value={values.customerId}
          onValueChange={(customerId) => {
            setValues((current) => ({
              ...current,
              customerId,
              allocations: [],
            }))

            setError('')
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select customer" />
          </SelectTrigger>

          <SelectContent>
            {customers
              .filter((customer) => customer.isActive)
              .map((customer) => (
                <SelectItem
                  key={customer.id}
                  value={customer.id}
                >
                  {customer.name}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="payment-amount">
            Payment amount (₹) *
          </Label>

          <Input
            id="payment-amount"
            type="number"
            min="0.01"
            step="0.01"
            required
            value={values.amount || ''}
            onChange={(event) =>
              updateValue(
                'amount',
                Number(event.target.value),
              )
            }
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="payment-date">
            Received date *
          </Label>

          <Input
            id="payment-date"
            type="date"
            required
            max={getBusinessDateKey()}
            value={values.receivedDate}
            onChange={(event) =>
              updateValue(
                'receivedDate',
                event.target.value,
              )
            }
          />
        </div>

        <div className="space-y-2">
          <Label>Payment method *</Label>

          <Select
            value={values.method}
            onValueChange={(value) =>
              updateValue(
                'method',
                value as RecordPaymentInput['method'],
              )
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              {PAYMENT_METHODS.map((method) => (
                <SelectItem
                  key={method}
                  value={method}
                >
                  {PAYMENT_METHOD_LABELS[method]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="payment-reference">
            Reference number
          </Label>

          <Input
            id="payment-reference"
            maxLength={150}
            placeholder="Transaction or cheque number"
            value={values.reference}
            onChange={(event) =>
              updateValue(
                'reference',
                event.target.value,
              )
            }
          />
        </div>
      </div>

      <section className="rounded-xl border">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b p-4">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <ReceiptText className="size-4 text-primary" />
              Allocate to invoices
            </h3>

            <p className="mt-1 text-xs text-muted-foreground">
              Select how this payment settles existing dues.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={
              customerInvoices.length === 0 ||
              values.amount <= 0
            }
            onClick={autoAllocate}
          >
            Auto allocate
          </Button>
        </div>

        <div className="max-h-64 divide-y overflow-y-auto">
          {customerInvoices.length === 0 && (
            <p className="p-5 text-center text-xs text-muted-foreground">
              {values.customerId
                ? 'No outstanding invoices. Payment will remain unallocated.'
                : 'Select a customer to view outstanding invoices.'}
            </p>
          )}

          {customerInvoices.map((item) => {
            const allocated =
              values.allocations.find(
                (allocation) =>
                  allocation.invoiceId ===
                  item.invoice.id,
              )?.amount ?? 0

            return (
              <div
                key={item.invoice.id}
                className="flex flex-wrap items-center justify-between gap-3 p-4"
              >
                <div>
                  <p className="font-mono text-xs font-semibold">
                    {item.invoice.invoiceNumber}
                  </p>

                  <p className="mt-1 text-xs text-[#b45309]">
                    Outstanding:{' '}
                    {formatCurrency(
                      item.outstandingAmount,
                    )}
                  </p>
                </div>

                <Input
                  aria-label={`Allocation for ${item.invoice.invoiceNumber}`}
                  className="w-32 text-right"
                  type="number"
                  min="0"
                  step="0.01"
                  max={item.outstandingAmount}
                  value={allocated || ''}
                  placeholder="₹0.00"
                  onChange={(event) =>
                    updateAllocation(
                      item.invoice.id,
                      Number(event.target.value),
                    )
                  }
                />
              </div>
            )
          })}
        </div>
      </section>

      <section className="space-y-3 rounded-xl bg-[#18211f] p-4 text-white">
        <div className="flex items-center justify-between text-sm">
          <span className="text-white/60">
            Payment amount
          </span>

          <span className="font-semibold">
            {formatCurrency(values.amount)}
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-white/60">
            Allocated amount
          </span>

          <span>
            {formatCurrency(allocatedAmount)}
          </span>
        </div>

        <div className="flex items-center justify-between border-t border-white/15 pt-3 text-sm">
          <span>Unallocated balance</span>

          <span
            className={`font-bold ${
              remainingAmount < 0
                ? 'text-red-300'
                : 'text-[#8fd5b9]'
            }`}
          >
            {formatCurrency(remainingAmount)}
          </span>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg bg-[#feecec] p-3 text-sm text-[#b91c1c]"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </div>
      )}

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenChange(false)}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          disabled={
            saving ||
            remainingAmount < 0 ||
            values.amount <= 0 ||
            !values.customerId
          }
        >
          <Wallet className="size-4" />
          {saving ? 'Recording...' : 'Record payment'}
        </Button>
      </DialogFooter>
    </form>
  )
}

export default function RecordPaymentDialog({
  open,
  onOpenChange,
  initialCustomerId,
  initialInvoiceId,
}: RecordPaymentDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-[680px]">
        <DialogHeader>
          <DialogTitle>Record customer payment</DialogTitle>

          <DialogDescription>
            Record a receipt and allocate it against
            outstanding invoices.
          </DialogDescription>
        </DialogHeader>

        {open && (
          <RecordPaymentForm
            onOpenChange={onOpenChange}
            initialCustomerId={initialCustomerId}
            initialInvoiceId={initialInvoiceId}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}