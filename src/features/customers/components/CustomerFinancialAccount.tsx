import { useMemo } from 'react'

import {
  Receipt,
  Wallet,
  CircleDollarSign,
  LockKeyhole,
} from 'lucide-react'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'

import { useAuthStore } from '@/stores/authStore'
import { useFinanceStore } from '@/stores/financeStore'

import {
  formatCurrency,
  formatDate,
} from '@/lib/formatters'

import { cn } from '@/lib/utils'

import { customerAccountService } from '../services/customerAccountService'

export default function CustomerFinancialAccount({
  customerId,
}: {
  customerId: string
}) {
  const user = useAuthStore(
    (state) => state.user,
  )

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated,
  )

  const invoices = useFinanceStore(
    (state) => state.invoices,
  )

  const payments = useFinanceStore(
    (state) => state.payments,
  )

  const allocations = useFinanceStore(
    (state) => state.allocations,
  )

  const canViewFinance =
    isAuthenticated &&
    user?.isActive === true &&
    user.role === 'super_admin'

  const account = useMemo(
    () =>
      canViewFinance
        ? customerAccountService.getAccount(
            customerId,
            {
              invoices,
              payments,
              allocations,
            },
          )
        : null,

    [
      canViewFinance,
      customerId,
      invoices,
      payments,
      allocations,
    ],
  )

  if (!account) {
    return null
  }

  const cards = [
    {
      label: 'Total invoiced',
      value: account.totalBilled,
      icon: Receipt,
    },
    {
      label: 'Payments received',
      value: account.totalPaid,
      icon: Wallet,
    },
    {
      label: 'Outstanding balance',
      value: account.outstanding,
      icon: CircleDollarSign,
    },
  ]

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-xl bg-[#18211f] p-5 text-white">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">
              Customer financial account
            </h2>

            <p className="mt-1 text-xs text-white/60">
              Issued invoices and recorded payments
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-md bg-white/10 px-3 py-2 text-xs">
            <LockKeyhole className="size-3.5" />
            Owner access only
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon

            return (
              <div
                key={card.label}
                className="rounded-lg border border-white/10 bg-white/5 p-4"
              >
                <Icon className="mb-3 size-5 text-[#e96532]" />

                <p className="text-xs text-white/60">
                  {card.label}
                </p>

                <p className="mt-2 text-2xl font-bold tabular-nums">
                  {formatCurrency(card.value)}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      <Tabs defaultValue="invoices">
        <TabsList>
          <TabsTrigger value="invoices">
            Invoices ({account.invoices.length})
          </TabsTrigger>

          <TabsTrigger value="payments">
            Payments ({account.payments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="invoices">
          <div className="overflow-x-auto rounded-xl border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead>
                    Invoice number
                  </TableHead>

                  <TableHead>Date</TableHead>

                  <TableHead>Type</TableHead>

                  <TableHead>Total</TableHead>

                  <TableHead>Paid</TableHead>

                  <TableHead>
                    Outstanding
                  </TableHead>

                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {account.invoices.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="py-10 text-center text-muted-foreground"
                    >
                      No issued invoices.
                    </TableCell>
                  </TableRow>
                )}

                {account.invoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-mono text-xs font-medium">
                      {invoice.invoiceNumber}
                    </TableCell>

                    <TableCell className="text-xs">
                      {formatDate(
                        invoice.issuedAt ??
                          invoice.createdAt,
                      )}
                    </TableCell>

                    <TableCell>
                      {invoice.invoiceType === 'gst'
                        ? 'GST'
                        : 'Non-GST'}
                    </TableCell>

                    <TableCell>
                      {formatCurrency(
                        invoice.totalAmount,
                      )}
                    </TableCell>

                    <TableCell>
                      {formatCurrency(
                        invoice.paidAmount,
                      )}
                    </TableCell>

                    <TableCell>
                      {formatCurrency(
                        invoice.outstandingAmount,
                      )}
                    </TableCell>

                    <TableCell>
                      <span
                        className={cn(
                          'rounded-md px-2 py-1 text-[11px] font-medium capitalize',

                          invoice.paymentStatus === 'paid'
                            ? 'bg-[#e4f2ec] text-[#267d68]'
                            : invoice.paymentStatus === 'partial'
                              ? 'bg-[#fff3db] text-[#b45309]'
                              : 'bg-[#feecec] text-[#b91c1c]',
                        )}
                      >
                        {invoice.paymentStatus}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="payments">
          <div className="overflow-x-auto rounded-xl border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead>
                    Payment ID
                  </TableHead>

                  <TableHead>
                    Received date
                  </TableHead>

                  <TableHead>Method</TableHead>

                  <TableHead>Reference</TableHead>

                  <TableHead className="text-right">
                    Amount
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {account.payments.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-10 text-center text-muted-foreground"
                    >
                      No payments recorded.
                    </TableCell>
                  </TableRow>
                )}

                {account.payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="font-mono text-xs">
                      {payment.id}
                    </TableCell>

                    <TableCell>
                      {formatDate(
                        payment.receivedAt,
                      )}
                    </TableCell>

                    <TableCell className="capitalize">
                      {payment.method.replaceAll(
                        '_',
                        ' ',
                      )}
                    </TableCell>

                    <TableCell className="text-xs text-muted-foreground">
                      {payment.reference ?? '—'}
                    </TableCell>

                    <TableCell className="text-right font-semibold text-[#267d68]">
                      {formatCurrency(
                        payment.amount,
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

// Requires the Phase 2.10 financeStore.ts and
// updated customerAccountService.ts.
//
// Existing UI and owner-only visibility are preserved.
// Financial data now updates reactively from financeStore.
//
// Frontend authorization only.
// Compilation and runtime verification pending.