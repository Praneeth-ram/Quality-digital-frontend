import { useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Download, FileSpreadsheet, BarChart3, WalletCards, AlertTriangle, BriefcaseBusiness } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { useAuthStore } from '@/stores/authStore'
import { useJobStore } from '@/stores/jobStore'
import { useCustomerStore } from '@/stores/customerStore'
import { useMachineStore } from '@/stores/machineStore'
import { useInventoryStore } from '@/stores/inventoryStore'
import { useFinanceStore } from '@/stores/financeStore'
import { formatCurrency, formatDate } from '@/lib/formatters'
import { JOB_STATUS_LABELS } from '@/config/business'

interface ReportRow {
  [key: string]: string | number
}

export default function ReportsPage() {
  const user = useAuthStore((state) => state.user)
  const jobs = useJobStore((state) => state.jobs)
  const customers = useCustomerStore((state) => state.customers)
  const machines = useMachineStore((state) => state.machines)
  const inventory = useInventoryStore((state) => state.items)
  const transactions = useInventoryStore((state) => state.transactions)
  const invoices = useFinanceStore((state) => state.invoices)
  const payments = useFinanceStore((state) => state.payments)

  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [customerId, setCustomerId] = useState('all')
  const [machineId, setMachineId] = useState('all')
  const [status, setStatus] = useState('all')
  const [performancePeriod, setPerformancePeriod] = useState('all')

  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'super_admin') return <Navigate to="/unauthorized" replace />

  const filteredJobs = useMemo(() => jobs.filter((job) => {
    if (customerId !== 'all' && job.customerId !== customerId) return false
    if (machineId !== 'all' && job.machineId !== machineId) return false
    if (status !== 'all' && job.status !== status) return false
    if (from && job.createdAt.slice(0, 10) < from) return false
    if (to && job.createdAt.slice(0, 10) > to) return false
    return true
  }), [jobs, customerId, machineId, status, from, to])

  const statusData = useMemo(() => Object.entries(JOB_STATUS_LABELS).map(([key, label]) => ({
    name: label,
    jobs: filteredJobs.filter((job) => job.status === key).length,
  })), [filteredJobs])

  const performanceJobs = useMemo(() => {
    if (performancePeriod === 'all') return filteredJobs
    const days = performancePeriod === '7d' ? 7 : performancePeriod === '30d' ? 30 : 90
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000
    return filteredJobs.filter((job) => new Date(job.createdAt).getTime() >= cutoff)
  }, [filteredJobs, performancePeriod])

  const machineData = useMemo(() => machines.map((machine) => {
    const machineJobs = performanceJobs.filter((job) => job.machineId === machine.id)
    const completedJobs = machineJobs.filter((job) => job.status === 'completed' || job.status === 'delivered')
    const turnaround = completedJobs.map((job) => (new Date(job.completedAt ?? job.updatedAt).getTime() - new Date(job.createdAt).getTime()) / 86400000)
    return {
    name: machine.name,
    jobs: machineJobs.length,
    completed: completedJobs.length,
    active: machineJobs.filter((job) => !['completed', 'delivered'].includes(job.status)).length,
    overdue: machineJobs.filter((job) => !['completed', 'delivered'].includes(job.status) && job.dueDate < new Date().toISOString()).length,
    turnaround: turnaround.length ? turnaround.reduce((sum, value) => sum + value, 0) / turnaround.length : 0,
  }}), [machines, performanceJobs])

  const customerReport = useMemo(() => customers.map((customer) => {
    const customerJobs = filteredJobs.filter((job) => job.customerId === customer.id)
    return { name: customer.name, jobs: customerJobs.length, completed: customerJobs.filter((job) => job.status === 'completed' || job.status === 'delivered').length, active: customerJobs.filter((job) => !['completed', 'delivered'].includes(job.status)).length }
  }).filter((row) => row.jobs > 0).sort((a, b) => b.jobs - a.jobs).slice(0, 8), [customers, filteredJobs])

  const consumedMaterials = useMemo(() => transactions.filter((transaction) => transaction.type === 'stock_out').reduce<Record<string, number>>((result, transaction) => { result[transaction.inventoryItemId] = (result[transaction.inventoryItemId] ?? 0) + transaction.quantity; return result }, {}), [transactions])

  const issuedInvoices = invoices.filter((invoice) => invoice.status === 'issued')
  const revenue = issuedInvoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0)
  const paid = payments.reduce((sum, payment) => sum + payment.amount, 0)
  const outstanding = Math.max(0, revenue - paid)
  const overdue = filteredJobs.filter((job) => job.status !== 'delivered' && job.status !== 'completed' && job.dueDate < new Date().toISOString()).length

  function downloadCsv(filename: string, rows: ReportRow[]) {
    if (rows.length === 0) return
    const headers = Object.keys(rows[0])
    const csvRows = [
      headers,
      ...rows.map((row) => headers.map((header) => String(row[header] ?? ''))),
    ]
    const csv = csvRows.map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = filename
    anchor.click()
    URL.revokeObjectURL(url)
  }

  function exportJobsCsv() {
    downloadCsv('job-report.csv', filteredJobs.map((job) => ({
      'Job number': job.jobNumber,
      Customer: customers.find((customer) => customer.id === job.customerId)?.name ?? job.customerId,
      Machine: machines.find((machine) => machine.id === job.machineId)?.name ?? '',
      Status: JOB_STATUS_LABELS[job.status],
      'Due date': formatDate(job.dueDate),
      'Created date': formatDate(job.createdAt),
    })))
  }

  async function exportExcel() {
    const { Workbook } = await import('exceljs')
    const workbook = new Workbook()
    const sheet = workbook.addWorksheet('Reports')
    sheet.addRow(['Report', 'Value'])
    sheet.addRow(['Revenue', revenue])
    sheet.addRow(['Payments', paid])
    sheet.addRow(['Outstanding', outstanding])
    sheet.addRow([])
    sheet.addRow(['Job', 'Customer', 'Machine', 'Status', 'Due date'])
    for (const job of filteredJobs) {
      sheet.addRow([
        job.jobNumber,
        customers.find((customer) => customer.id === job.customerId)?.name ?? job.customerId,
        machines.find((machine) => machine.id === job.machineId)?.name ?? '',
        JOB_STATUS_LABELS[job.status],
        formatDate(job.dueDate),
      ])
    }
    const buffer = await workbook.xlsx.writeBuffer()
    const url = URL.createObjectURL(new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'quality-digital-reports.xlsx'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main className="min-w-0 space-y-6 pb-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div><div className="flex items-center gap-2"><BarChart3 className="size-4 text-primary" /><span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Performance and analytics</span></div><h1 className="mt-2 text-3xl font-bold tracking-tight">Reporting &amp; Filters</h1><p className="mt-2 text-sm text-muted-foreground">Review operational performance, financial health and stock movement.</p></div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportJobsCsv}><Download className="size-4" /> Export CSV</Button>
          <Button onClick={exportExcel}><FileSpreadsheet className="size-4" /> Excel</Button>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {[
          ['Revenue', formatCurrency(revenue)],
          ['Payments', formatCurrency(paid)],
          ['Outstanding', formatCurrency(outstanding)],
          ['Completed', String(filteredJobs.filter((job) => job.status === 'completed' || job.status === 'delivered').length)],
          ['Overdue', String(overdue)],
        ].map(([label, value], index) => { const Icon = [WalletCards, WalletCards, WalletCards, BriefcaseBusiness, AlertTriangle][index]; const color = ['bg-[#e4f2ec] text-[#267d68]', 'bg-[#e8efff] text-[#2563eb]', 'bg-[#fce9df] text-[#b74a20]', 'bg-[#e8efff] text-[#2563eb]', 'bg-[#feecec] text-[#b91c1c]'][index]; return <Card key={label} className="shadow-sm"><CardContent className="flex items-center gap-3 p-4"><div className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${color}`}><Icon className="size-5" /></div><div><p className="text-xl font-bold tabular-nums">{value}</p><p className="text-xs text-muted-foreground">{label}</p></div></CardContent></Card> })}
      </div>

      <Card className="shadow-sm">
        <CardHeader className="border-b bg-muted/20"><CardTitle className="text-base">Report filters</CardTitle><p className="text-xs text-muted-foreground">Adjust the reporting period and operational scope.</p></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Select value={customerId} onValueChange={setCustomerId}><SelectTrigger className="h-8 min-w-36 bg-background"><SelectValue placeholder="All customers" /></SelectTrigger><SelectContent><SelectItem value="all">All customers</SelectItem>{customers.map((customer) => <SelectItem key={customer.id} value={customer.id}>{customer.name}</SelectItem>)}</SelectContent></Select>
          <Select value={machineId} onValueChange={setMachineId}><SelectTrigger className="h-8 min-w-36 bg-background"><SelectValue placeholder="All machines" /></SelectTrigger><SelectContent><SelectItem value="all">All machines</SelectItem>{machines.map((machine) => <SelectItem key={machine.id} value={machine.id}>{machine.name}</SelectItem>)}</SelectContent></Select>
          <Select value={status} onValueChange={setStatus}><SelectTrigger className="h-8 min-w-36 bg-background"><SelectValue placeholder="All statuses" /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem>{Object.entries(JOB_STATUS_LABELS).map(([key, label]) => <SelectItem key={key} value={key}>{label}</SelectItem>)}</SelectContent></Select>
          <Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} className="w-36" />
          <Input type="date" value={to} onChange={(event) => setTo(event.target.value)} className="w-36" />
        </CardContent>
      </Card>

      <nav aria-label="Report sections" className="sticky top-0 z-10 flex gap-1 overflow-x-auto rounded-lg border bg-card p-1 shadow-sm">
        {[['overview', 'Overview'], ['machine-performance', 'Machine performance'], ['customer-activity', 'Customers & inventory']].map(([id, label]) => <a key={id} href={`#${id}`} className="shrink-0 rounded-md px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">{label}</a>)}
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/20 bg-primary/[0.04] px-4 py-3 text-xs"><span><b>{filteredJobs.length}</b> jobs · <b>{customerReport.length}</b> customers · <b>{machines.length}</b> machines in the selected scope</span><span className="text-muted-foreground">{from || 'All dates'} {to ? `– ${to}` : ''}</span></div>

      <div id="overview" className="grid scroll-mt-4 gap-4 lg:grid-cols-2">
        <Card className="shadow-sm"><CardHeader className="border-b bg-muted/20"><CardTitle className="text-base">Jobs by status</CardTitle></CardHeader><CardContent className="h-72 pt-5"><ResponsiveContainer width="100%" height="100%"><BarChart data={statusData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="jobs" fill="#E96532" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></CardContent></Card>
        <Card className="shadow-sm"><CardHeader className="border-b bg-muted/20"><CardTitle className="text-base">Jobs by machine</CardTitle></CardHeader><CardContent className="h-72 pt-5"><ResponsiveContainer width="100%" height="100%"><BarChart data={machineData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="jobs" fill="#267D68" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></CardContent></Card>
      </div>

      <Card id="machine-performance" className="scroll-mt-4 overflow-hidden shadow-sm">
        <CardHeader className="flex-row flex-wrap items-start justify-between gap-3 border-b bg-muted/20"><div><CardTitle className="text-base">Machine performance</CardTitle><p className="mt-1 text-xs text-muted-foreground">Productivity, completion, overdue work, and average turnaround.</p></div><Select value={performancePeriod} onValueChange={setPerformancePeriod}><SelectTrigger className="h-8 w-36 bg-background"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All time</SelectItem><SelectItem value="7d">Last 7 days</SelectItem><SelectItem value="30d">Last 30 days</SelectItem><SelectItem value="90d">Last 90 days</SelectItem></SelectContent></Select></CardHeader>
        <CardContent className="p-0"><div className="overflow-x-auto"><Table><TableHeader><TableRow className="bg-muted/40"><TableHead>Machine</TableHead><TableHead className="text-right">Total jobs</TableHead><TableHead className="text-right">Completed</TableHead><TableHead className="text-right">Active</TableHead><TableHead className="text-right">Overdue</TableHead><TableHead className="text-right">Avg. turnaround</TableHead></TableRow></TableHeader><TableBody>{machineData.map((machine) => <TableRow key={machine.name}><TableCell className="font-medium">{machine.name}</TableCell><TableCell className="text-right tabular-nums">{machine.jobs}</TableCell><TableCell className="text-right font-medium text-[#267d68] tabular-nums">{machine.completed}</TableCell><TableCell className="text-right tabular-nums">{machine.active}</TableCell><TableCell className="text-right font-medium text-[#b91c1c] tabular-nums">{machine.overdue}</TableCell><TableCell className="text-right text-xs tabular-nums">{machine.turnaround ? `${machine.turnaround.toFixed(1)} days` : '—'}</TableCell></TableRow>)}</TableBody></Table></div></CardContent>
      </Card>

      <div id="customer-activity" className="grid scroll-mt-4 gap-4 lg:grid-cols-2">
        <Card id="customer-report" className="scroll-mt-4 overflow-hidden shadow-sm"><CardHeader className="border-b bg-muted/20"><CardTitle className="text-base">Customer activity</CardTitle><p className="text-xs text-muted-foreground">Jobs and completion status by customer.</p></CardHeader><CardContent className="p-0"><Table><TableHeader><TableRow><TableHead>Customer</TableHead><TableHead className="text-right">Jobs</TableHead><TableHead className="text-right">Active</TableHead><TableHead className="text-right">Completed</TableHead></TableRow></TableHeader><TableBody>{customerReport.map((row) => <TableRow key={row.name}><TableCell className="font-medium">{row.name}</TableCell><TableCell className="text-right tabular-nums">{row.jobs}</TableCell><TableCell className="text-right tabular-nums">{row.active}</TableCell><TableCell className="text-right text-[#267d68] tabular-nums">{row.completed}</TableCell></TableRow>)}</TableBody></Table></CardContent></Card>
        <Card className="overflow-hidden shadow-sm"><CardHeader className="border-b bg-muted/20"><CardTitle className="text-base">Inventory consumption</CardTitle><p className="text-xs text-muted-foreground">Material issued against production work.</p></CardHeader><CardContent className="p-0"><Table><TableHeader><TableRow><TableHead>Material</TableHead><TableHead>Unit</TableHead><TableHead className="text-right">Consumed</TableHead></TableRow></TableHeader><TableBody>{Object.entries(consumedMaterials).map(([itemId, quantity]) => { const item = inventory.find((entry) => entry.id === itemId); return <TableRow key={itemId}><TableCell className="font-medium">{item?.name ?? itemId}</TableCell><TableCell className="text-xs text-muted-foreground">{item?.unit ?? '—'}</TableCell><TableCell className="text-right font-medium tabular-nums">{quantity}</TableCell></TableRow> })}</TableBody></Table></CardContent></Card>
      </div>

      <Card className="overflow-hidden shadow-sm"><CardHeader className="border-b bg-muted/20"><CardTitle className="text-base">Billing and collection report</CardTitle><p className="text-xs text-muted-foreground">Invoice status and collection position for the reporting workspace.</p></CardHeader><CardContent className="p-0"><Table><TableHeader><TableRow><TableHead>Status</TableHead><TableHead className="text-right">Invoices</TableHead><TableHead className="text-right">Value</TableHead></TableRow></TableHeader><TableBody>{(['draft', 'issued', 'paid', 'partial', 'unpaid'] as const).map((invoiceStatus) => { const rows = invoices.filter((invoice) => invoice.status === invoiceStatus); return <TableRow key={invoiceStatus}><TableCell className="font-medium capitalize">{invoiceStatus === 'partial' ? 'Partially paid' : invoiceStatus}</TableCell><TableCell className="text-right tabular-nums">{rows.length}</TableCell><TableCell className="text-right font-medium tabular-nums">{formatCurrency(rows.reduce((sum, invoice) => sum + invoice.totalAmount, 0))}</TableCell></TableRow> })}</TableBody></Table></CardContent></Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden shadow-sm"><CardHeader className="border-b bg-muted/20"><CardTitle className="text-base">Job report</CardTitle><p className="text-xs text-muted-foreground">Latest jobs in the selected reporting scope.</p></CardHeader><CardContent className="px-0"><Table><TableHeader><TableRow className="bg-muted/40"><TableHead>Job</TableHead><TableHead>Customer</TableHead><TableHead>Status</TableHead><TableHead>Due</TableHead></TableRow></TableHeader><TableBody>{filteredJobs.slice(0, 12).map((job) => <TableRow key={job.id}><TableCell>{job.jobNumber}</TableCell><TableCell>{customers.find((customer) => customer.id === job.customerId)?.name ?? job.customerId}</TableCell><TableCell>{JOB_STATUS_LABELS[job.status]}</TableCell><TableCell>{formatDate(job.dueDate)}</TableCell></TableRow>)}{filteredJobs.length === 0 && <TableRow><TableCell colSpan={4} className="h-20 text-center text-muted-foreground">No jobs match the filters.</TableCell></TableRow>}</TableBody></Table></CardContent></Card>
        <Card className="overflow-hidden shadow-sm"><CardHeader className="border-b bg-muted/20"><CardTitle className="text-base">Stock movement</CardTitle><p className="text-xs text-muted-foreground">Recent inventory changes and current balance.</p></CardHeader><CardContent className="px-0"><Table><TableHeader><TableRow className="bg-muted/40"><TableHead>Material</TableHead><TableHead>Movement</TableHead><TableHead>Quantity</TableHead><TableHead>Balance</TableHead></TableRow></TableHeader><TableBody>{transactions.slice(0, 12).map((transaction) => { const item = inventory.find((entry) => entry.id === transaction.inventoryItemId); return <TableRow key={transaction.id}><TableCell>{item?.name ?? transaction.inventoryItemId}</TableCell><TableCell>{transaction.type.replace('_', ' ')}</TableCell><TableCell>{transaction.quantity}</TableCell><TableCell>{transaction.newStock}</TableCell></TableRow> })}{transactions.length === 0 && <TableRow><TableCell colSpan={4} className="h-20 text-center text-muted-foreground">No stock movements recorded.</TableCell></TableRow>}</TableBody></Table></CardContent></Card>
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t pt-4"><p className="text-xs text-muted-foreground">Quality Digital Signs · PrintFlow</p><p className="text-xs text-muted-foreground">Operational and financial reporting.</p></footer>
    </main>
  )
}
