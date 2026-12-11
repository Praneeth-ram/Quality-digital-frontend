import { useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Download, Plus, BookOpen, Users, WalletCards, ArrowLeftRight, FileCheck, Search, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'

import { useAuthStore } from '@/stores/authStore'
import { useCustomerStore } from '@/stores/customerStore'
import { useLedgerStore } from '@/stores/ledgerStore'
import { useFinanceStore } from '@/stores/financeStore'
import { useActivityStore } from '@/stores/activityStore'
import { formatCurrency, formatDate } from '@/lib/formatters'
import type { LedgerEntry } from '@/features/ledger/types/ledgertypes'

export default function LedgerPage() {
  const user = useAuthStore((state) => state.user)
  const customers = useCustomerStore((state) => state.customers)
  const manualEntries = useLedgerStore((state) => state.manualEntries)
  const addManualEntry = useLedgerStore((state) => state.addManualEntry)
  const record = useActivityStore((state) => state.record)
  const invoices = useFinanceStore((state) => state.invoices)
  const payments = useFinanceStore((state) => state.payments)

  const [customerId, setCustomerId] = useState('all')
  const [typeFilter, setTypeFilter] = useState<'all' | 'invoice' | 'payment' | 'manual_debit' | 'manual_credit'>('all')
  const [search, setSearch] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    customerId: '',
    type: 'manual_debit' as 'manual_debit' | 'manual_credit',
    amount: '',
    description: '',
    entryDate: new Date().toISOString().slice(0, 10),
  })
  const [error, setError] = useState('')

  const entries = useMemo<LedgerEntry[]>(() => {
    const automatic: LedgerEntry[] = []
    for (const invoice of invoices) {
      if (invoice.status !== 'issued') continue
      automatic.push({
        id: `invoice-${invoice.id}`,
        sourceId: invoice.id,
        customerId: invoice.customerId,
        type: 'invoice',
        amount: invoice.totalAmount,
        description: `Issued ${invoice.billingType === 'periodic' ? 'periodic ' : ''}invoice ${invoice.invoiceNumber}`,
        entryDate: invoice.issuedAt ?? invoice.createdAt,
        createdBy: invoice.issuedBy ?? invoice.createdBy,
        isAutomatic: true,
      })
    }
    for (const payment of payments) {
      automatic.push({
        id: `payment-${payment.id}`,
        sourceId: payment.id,
        customerId: payment.customerId,
        type: 'payment',
        amount: payment.amount,
        description: `Payment ${payment.reference ?? payment.id}`,
        entryDate: payment.receivedAt,
        createdBy: 'USR-001',
        isAutomatic: true,
      })
    }
    return [...manualEntries, ...automatic].sort(
      (a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime(),
    )
  }, [manualEntries, invoices, payments])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return entries.filter((entry) => {
      if (customerId !== 'all' && entry.customerId !== customerId) return false
      if (typeFilter !== 'all' && entry.type !== typeFilter) return false
      if (from && entry.entryDate.slice(0, 10) < from) return false
      if (to && entry.entryDate.slice(0, 10) > to) return false
      if (query) {
        const customerName = customers.find((c) => c.id === entry.customerId)?.name.toLowerCase() ?? ''
        const desc = entry.description.toLowerCase()
        const ref = entry.sourceId.toLowerCase()
        if (!customerName.includes(query) && !desc.includes(query) && !ref.includes(query)) return false
      }
      return true
    })
  }, [entries, customerId, typeFilter, from, to, search, customers])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const paginatedEntries = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, currentPage, pageSize])

  const hasActiveFilters = customerId !== 'all' || typeFilter !== 'all' || search !== '' || from !== '' || to !== ''

  function resetFilters() {
    setCustomerId('all')
    setTypeFilter('all')
    setSearch('')
    setFrom('')
    setTo('')
    setPage(1)
  }

  const balances = useMemo(() => customers.map((customer) => {
    const customerEntries = entries.filter((entry) => entry.customerId === customer.id)
    const balance = customerEntries.reduce((sum, entry) => {
      if (entry.type === 'invoice' || entry.type === 'manual_debit') return sum + entry.amount
      return sum - entry.amount
    }, 0)
    return { customer, balance }
  }).filter((item) => item.balance !== 0), [customers, entries])

  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'super_admin') return <Navigate to="/unauthorized" replace />

  function submitManualEntry() {
    setError('')
    try {
      const amount = Number(form.amount)
      if (!Number.isInteger(amount)) throw new Error('Enter a whole amount.')
      const entry = addManualEntry(
        form.customerId,
        form.type,
        amount,
        form.description,
        form.entryDate,
      )
      record(
        form.type === 'manual_debit' ? 'Manual debit added' : 'Manual credit added',
        'ledger',
        entry.id,
        undefined,
        `${amount} paise`,
        true,
      )
      setOpen(false)
      setForm({
        customerId: '',
        type: 'manual_debit',
        amount: '',
        description: '',
        entryDate: new Date().toISOString().slice(0, 10),
      })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to add ledger entry.')
    }
  }

  function exportCsv() {
    const rows = [
      ['Date', 'Customer', 'Type', 'Description', 'Amount', 'Automatic'],
      ...filtered.map((entry) => [
        entry.entryDate,
        customers.find((customer) => customer.id === entry.customerId)?.name ?? entry.customerId,
        entry.type,
        entry.description,
        String(entry.amount),
        String(entry.isAutomatic),
      ]),
    ]
    const csv = rows.map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'customer-ledger.csv'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main className="min-w-0 space-y-5 pb-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="size-4 text-primary" />
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Finance Operations</span>
          </div>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">B2B Ledger &amp; Outstanding Dues</h1>
          <p className="mt-1 text-sm text-muted-foreground">Track customer balances, invoices, payments and account adjustments.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="font-medium" onClick={exportCsv}>
            <Download className="size-4" />
            Export CSV
          </Button>
          <Button className="font-medium" onClick={() => setOpen(true)}>
            <Plus className="size-4" />
            Manual Entry
          </Button>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Users, label: 'Customer Accounts', value: balances.length, color: 'bg-[#e8efff] text-[#2563eb]' },
          { icon: WalletCards, label: 'Outstanding', value: formatCurrency(balances.reduce((sum, item) => sum + Math.max(0, item.balance), 0)), color: 'bg-[#fff3db] text-[#b45309]' },
          { icon: ArrowLeftRight, label: 'Transactions', value: entries.length, color: 'bg-[#fce9df] text-[#b74a20]' },
          { icon: FileCheck, label: 'Issued Invoices', value: invoices.filter((invoice) => invoice.status === 'issued').length, color: 'bg-[#e4f2ec] text-[#267d68]' },
        ].map(({ icon: Icon, label, value, color }) => (
          <Card key={label}>
            <CardContent className="flex items-start justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="text-xs font-normal text-muted-foreground">{label}</p>
                <p className="mt-1.5 text-xl font-semibold tracking-tight tabular-nums">{value}</p>
              </div>
              <div className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${color}`}>
                <Icon className="size-4" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 border-b bg-muted/20 py-3.5">
          <div>
            <CardTitle className="text-base font-semibold">Running Balances</CardTitle>
            <p className="mt-0.5 text-xs text-muted-foreground">Select an account to filter its transaction history.</p>
          </div>
          {customerId !== 'all' && (
            <Button variant="ghost" size="sm" onClick={() => { setCustomerId('all'); setPage(1) }}>
              Show all accounts
            </Button>
          )}
        </CardHeader>
        <CardContent className="grid gap-2.5 pt-4 sm:grid-cols-2 lg:grid-cols-3">
          {balances.map(({ customer, balance }) => {
            const isSelected = customerId === customer.id
            return (
              <button
                key={customer.id}
                type="button"
                className={`flex items-center justify-between rounded-lg border p-3 text-left transition-colors ${
                  isSelected
                    ? 'border-[#267d68] bg-[#e4f2ec]/50'
                    : 'bg-card hover:bg-muted/50'
                }`}
                onClick={() => { setCustomerId(isSelected ? 'all' : customer.id); setPage(1) }}
              >
                <span className="min-w-0 pr-2">
                  <span className="block truncate text-sm font-medium">{customer.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {balance > 0 ? 'Receivable' : balance < 0 ? 'Advance / Credit' : 'Settled'}
                  </span>
                </span>
                <span
                  className={`shrink-0 text-sm font-medium tabular-nums ${
                    balance > 0 ? 'text-foreground' : 'text-[#267d68]'
                  }`}
                >
                  {formatCurrency(balance)}
                </span>
              </button>
            )
          })}
          {balances.length === 0 && <p className="text-sm text-muted-foreground">No outstanding customer balances.</p>}
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="border-b bg-muted/20 py-3.5">
          <CardTitle className="text-base font-semibold">Transaction History</CardTitle>
          <p className="mt-0.5 text-xs text-muted-foreground">Invoices, payments and manual account entries.</p>
        </CardHeader>
        <div className="flex flex-wrap items-center gap-2 border-b p-3.5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => { setSearch(event.target.value); setPage(1) }}
              placeholder="Search customer, reference or description..."
              className="h-8 pl-8 text-xs"
            />
          </div>
          <Select value={customerId} onValueChange={(value) => { setCustomerId(value); setPage(1) }}>
            <SelectTrigger className="h-8 w-40 bg-background text-xs"><SelectValue placeholder="All customers" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All customers</SelectItem>
              {customers.map((customer) => <SelectItem key={customer.id} value={customer.id}>{customer.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={(value) => { setTypeFilter(value as typeof typeFilter); setPage(1) }}>
            <SelectTrigger className="h-8 w-40 bg-background text-xs"><SelectValue placeholder="All types" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              <SelectItem value="invoice">Invoice</SelectItem>
              <SelectItem value="payment">Payment</SelectItem>
              <SelectItem value="manual_debit">Manual Debit</SelectItem>
              <SelectItem value="manual_credit">Manual Credit</SelectItem>
            </SelectContent>
          </Select>
          <Input type="date" aria-label="From date" value={from} onChange={(event) => { setFrom(event.target.value); setPage(1) }} className="h-8 w-34 text-xs" />
          <Input type="date" aria-label="To date" value={to} onChange={(event) => { setTo(event.target.value); setPage(1) }} className="h-8 w-34 text-xs" />
          <Button variant="outline" size="sm" className="h-8 text-xs font-medium" disabled={!hasActiveFilters} onClick={resetFilters}>
            <RotateCcw className="size-3.5" />
            Reset
          </Button>
        </div>
        <CardContent className="px-0 py-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead className="font-medium">Date</TableHead>
                <TableHead className="font-medium">Customer</TableHead>
                <TableHead className="font-medium">Type</TableHead>
                <TableHead className="font-medium">Description</TableHead>
                <TableHead className="text-right font-medium">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedEntries.map((entry) => {
                const isCredit = entry.type === 'payment' || entry.type === 'manual_credit'
                const typeBadgeClass =
                  entry.type === 'invoice'
                    ? 'border-transparent bg-[#fce9df] text-[#b74a20]'
                    : entry.type === 'payment'
                      ? 'border-transparent bg-[#e4f2ec] text-[#267d68]'
                      : 'border-transparent bg-[#fff3db] text-[#b45309]'
                return (
                  <TableRow key={entry.id} className="hover:bg-muted/30">
                    <TableCell className="text-xs font-normal tabular-nums text-muted-foreground">{formatDate(entry.entryDate)}</TableCell>
                    <TableCell className="font-medium">{customers.find((customer) => customer.id === entry.customerId)?.name ?? entry.customerId}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`font-medium capitalize ${typeBadgeClass}`}>
                        {entry.type.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-normal">
                      <span>{entry.description}</span>
                      {entry.isAutomatic ? (
                        <Badge variant="secondary" className="ml-2 font-normal">Auto</Badge>
                      ) : (
                        <Badge className="ml-2 border-transparent bg-[#fff3db] font-normal text-[#b45309] hover:bg-[#fff3db]">Manual</Badge>
                      )}
                    </TableCell>
                    <TableCell className={`text-right font-medium tabular-nums ${isCredit ? 'text-[#267d68]' : 'text-foreground'}`}>
                      {formatCurrency(isCredit ? -entry.amount : entry.amount)}
                    </TableCell>
                  </TableRow>
                )
              })}
              {paginatedEntries.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">No ledger entries match the filters.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
          <div className="flex items-center gap-3 text-xs text-muted-foreground tabular-nums">
            <span>
              {filtered.length === 0
                ? '0 records'
                : `${(currentPage - 1) * pageSize + 1}–${Math.min(currentPage * pageSize, filtered.length)} of ${filtered.length} records`}
            </span>
            <div className="flex items-center gap-1.5">
              <span>Rows</span>
              <Select value={String(pageSize)} onValueChange={(value) => { setPageSize(Number(value)); setPage(1) }}>
                <SelectTrigger className="h-7 w-16 bg-background text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button variant="outline" size="sm" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>
              <ChevronLeft className="size-4" />
              Previous
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setPage(pageNum)}
                className={
                  pageNum === currentPage
                    ? 'flex size-8 items-center justify-center rounded-md bg-[#18211f] text-xs font-medium text-white tabular-nums'
                    : 'flex size-8 items-center justify-center rounded-md border text-xs font-medium text-muted-foreground tabular-nums hover:bg-muted'
                }
              >
                {pageNum}
              </button>
            ))}
            <Button variant="outline" size="sm" disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)}>
              Next
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Manual ledger entry</DialogTitle></DialogHeader>
          <div className="space-y-3">
            {error && <p className="rounded-md bg-error-background p-2 text-sm text-error">{error}</p>}
            <div className="space-y-1"><Label>Customer</Label><Select value={form.customerId} onValueChange={(value) => setForm({ ...form, customerId: value })}><SelectTrigger className="h-9 w-full bg-background"><SelectValue placeholder="Select customer" /></SelectTrigger><SelectContent>{customers.map((customer) => <SelectItem key={customer.id} value={customer.id}>{customer.name}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-1"><Label>Entry type</Label><Select value={form.type} onValueChange={(value) => setForm({ ...form, type: value as 'manual_debit' | 'manual_credit' })}><SelectTrigger className="h-9 w-full bg-background"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="manual_debit">Debit</SelectItem><SelectItem value="manual_credit">Credit</SelectItem></SelectContent></Select></div>
            <div className="space-y-1"><Label>Amount (paise)</Label><Input type="number" min="1" step="1" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></div>
            <div className="space-y-1"><Label>Date</Label><Input type="date" value={form.entryDate} onChange={(event) => setForm({ ...form, entryDate: event.target.value })} /></div>
            <div className="space-y-1"><Label>Description</Label><Textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></div>
            <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={submitManualEntry}>Add entry</Button></div>
          </div>
        </DialogContent>
      </Dialog>
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t pt-4"><p className="text-xs text-muted-foreground">Quality Digital Signs · PrintFlow</p><p className="text-xs text-muted-foreground">Financial records and customer accounts.</p></footer>
    </main>
  )
}
