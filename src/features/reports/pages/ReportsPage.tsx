import { useMemo, useState, type ReactNode } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  Activity,
  BarChart3,
  Boxes,
  CalendarDays,
  Download,
  FileSpreadsheet,
  FileText,
  IndianRupee,
  Package,
  RefreshCcw,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import StatusBadge from '@/components/shared/StatusBadge'
import { useAuthStore } from '@/stores/authStore'
import { useJobStore } from '@/stores/jobStore'
import { useCustomerStore } from '@/stores/customerStore'
import { useMachineStore } from '@/stores/machineStore'
import { useInventoryStore } from '@/stores/inventoryStore'
import { useFinanceStore } from '@/stores/financeStore'
import { formatCurrency, formatDate } from '@/lib/formatters'
import { JOB_STATUS_LABELS } from '@/config/business'
import type { JobStatus } from '@/types/jobtypes'
import type { Job } from '@/types/jobtypes'

type Tab = 'overview' | 'jobs' | 'machines' | 'customers' | 'inventory' | 'billing'
type DatePreset = 'today' | 'yesterday' | '7d' | '30d' | 'month' | 'last-month' | 'all' | 'custom'
type Row = Record<string, string | number>

const tabs: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'jobs', label: 'Jobs', icon: FileText },
  { id: 'machines', label: 'Machine Performance', icon: Wrench },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'billing', label: 'Billing & Collections', icon: IndianRupee },
]

function inRange(value: string, from: string, to: string) {
  const day = value.slice(0, 10)
  return (!from || day >= from) && (!to || day <= to)
}

function Stat({ label, value, icon: Icon, tone = 'green' }: { label: string; value: string | number; icon: LucideIcon; tone?: 'green' | 'orange' | 'red' }) {
  const tones = { green: 'bg-[#e4f2ec] text-[#267d68]', orange: 'bg-[#fce9df] text-[#b74a20]', red: 'bg-[#feecec] text-[#dc2626]' }
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="text-xs font-normal text-muted-foreground">{label}</p>
          <p className="mt-1.5 truncate text-xl font-semibold tracking-tight tabular-nums">{value}</p>
        </div>
        <div className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${tones[tone]}`}>
          <Icon className="size-4" />
        </div>
      </CardContent>
    </Card>
  )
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
  const allocations = useFinanceStore((state) => state.allocations)
  const navigate = useNavigate()

  const [tab, setTab] = useState<Tab>('overview')
  const [preset, setPreset] = useState<DatePreset>('all')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [customerId, setCustomerId] = useState('all')
  const [machineId, setMachineId] = useState('all')
  const [status, setStatus] = useState<JobStatus | 'all'>('all')
  const [product, setProduct] = useState('all')

  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'super_admin') return <Navigate to="/unauthorized" replace />

  const products = [...new Set(jobs.map((job) => job.productId))]
  const effectiveDates = useMemo(() => {
    if (preset === 'all' || preset === 'custom') return { from, to }
    const now = new Date()
    const end = new Date(now)
    const start = new Date(now)
    if (preset === 'today') { start.setHours(0, 0, 0, 0) }
    if (preset === 'yesterday') { start.setDate(start.getDate() - 1); end.setDate(end.getDate() - 1) }
    if (preset === '7d') start.setDate(start.getDate() - 6)
    if (preset === '30d') start.setDate(start.getDate() - 29)
    if (preset === 'month') start.setDate(1)
    if (preset === 'last-month') { start.setMonth(start.getMonth() - 1, 1); end.setDate(0) }
    return { from: start.toISOString().slice(0, 10), to: end.toISOString().slice(0, 10) }
  }, [preset, from, to])

  const filteredJobs = useMemo(() => jobs.filter((job) =>
    (customerId === 'all' || job.customerId === customerId) &&
    (machineId === 'all' || job.machineId === machineId) &&
    (status === 'all' || job.status === status) &&
    (product === 'all' || job.productId === product) &&
    inRange(job.createdAt, effectiveDates.from, effectiveDates.to),
  ), [jobs, customerId, machineId, status, product, effectiveDates])

  const issuedInvoices = invoices.filter((invoice) => invoice.status === 'issued' && inRange(invoice.issuedAt ?? invoice.createdAt, effectiveDates.from, effectiveDates.to))
  const paid = allocations.filter((allocation) => issuedInvoices.some((invoice) => invoice.id === allocation.invoiceId)).reduce((sum, allocation) => sum + allocation.amount, 0)
  const invoiced = issuedInvoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0)
  const outstanding = Math.max(0, invoiced - paid)
  const completed = filteredJobs.filter((job) => job.status === 'completed' || job.status === 'delivered')
  const active = filteredJobs.filter((job) => job.status !== 'completed' && job.status !== 'delivered')
  const overdue = active.filter((job) => job.dueDate.slice(0, 10) < new Date().toISOString().slice(0, 10))
  const activeFilterCount = [customerId, machineId, status, product].filter((value) => value !== 'all').length + (preset !== 'all' ? 1 : 0)

  const reset = () => { setPreset('all'); setFrom(''); setTo(''); setCustomerId('all'); setMachineId('all'); setStatus('all'); setProduct('all') }
  const customerName = (id: string) => customers.find((customer) => customer.id === id)?.name ?? id
  const machineName = (id: string | null) => machines.find((machine) => machine.id === id)?.name ?? 'Unassigned'

  function rowsForExport(): Row[] {
    if (tab === 'jobs' || tab === 'overview') return filteredJobs.map((job) => ({ 'Job ID': job.jobNumber, Customer: customerName(job.customerId), Machine: machineName(job.machineId), Status: JOB_STATUS_LABELS[job.status], 'Created date': formatDate(job.createdAt), 'Due date': formatDate(job.dueDate) }))
    if (tab === 'machines') return machines.map((machine) => { const list = filteredJobs.filter((job) => job.machineId === machine.id); const done = list.filter((job) => job.status === 'completed' || job.status === 'delivered').length; return { Machine: machine.name, 'Assigned jobs': list.length, Completed: done, Active: list.length - done, 'Completion rate': list.length ? `${Math.round(done / list.length * 100)}%` : 'N/A' } })
    if (tab === 'customers') return customers.map((customer) => { const list = filteredJobs.filter((job) => job.customerId === customer.id); return { Customer: customer.name, Type: customer.type, Jobs: list.length, Completed: list.filter((job) => job.status === 'completed' || job.status === 'delivered').length } }).filter((row) => row.Jobs > 0)
    if (tab === 'inventory') return transactions.filter((transaction) => inRange(transaction.createdAt, effectiveDates.from, effectiveDates.to)).map((transaction) => ({ Material: inventory.find((item) => item.id === transaction.inventoryItemId)?.name ?? transaction.inventoryItemId, Movement: transaction.type, Quantity: transaction.quantity, Date: formatDate(transaction.createdAt) }))
    return issuedInvoices.map((invoice) => ({ Invoice: invoice.invoiceNumber, Customer: customerName(invoice.customerId), Type: invoice.invoiceType, Status: invoice.status, Total: invoice.totalAmount }))
  }

  function downloadCsv() {
    const rows = rowsForExport(); if (!rows.length) return
    const headers = Object.keys(rows[0]); const csv = [headers, ...rows.map((row) => headers.map((key) => String(row[key] ?? '')))].map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(',')).join('\n')
    const anchor = document.createElement('a'); anchor.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); anchor.download = `quality-digital-${tab}-${new Date().toISOString().slice(0, 10)}.csv`; anchor.click()
  }

  async function downloadExcel() {
    const { Workbook } = await import('exceljs'); const rows = rowsForExport(); if (!rows.length) return
    const workbook = new Workbook(); const sheet = workbook.addWorksheet('Report'); const headers = Object.keys(rows[0]); sheet.addRow(headers); rows.forEach((row) => sheet.addRow(headers.map((key) => row[key]))); sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } }; sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '247B63' } }; sheet.columns.forEach((column) => { column.width = 18 })
    const buffer = await workbook.xlsx.writeBuffer(); const anchor = document.createElement('a'); anchor.href = URL.createObjectURL(new Blob([buffer])); anchor.download = `quality-digital-${tab}-${new Date().toISOString().slice(0, 10)}.xlsx`; anchor.click()
  }

  const statusData = Object.entries(JOB_STATUS_LABELS).map(([key, label]) => ({ name: label, jobs: filteredJobs.filter((job) => job.status === key).length }))
  const machineData = machines.map((machine) => { const list = filteredJobs.filter((job) => job.machineId === machine.id); const done = list.filter((job) => job.status === 'completed' || job.status === 'delivered').length; return { name: machine.name, jobs: list.length, completed: done, active: list.length - done, rate: list.length ? Math.round(done / list.length * 100) : 0 } })
  const customerData = customers.map((customer) => { const list = filteredJobs.filter((job) => job.customerId === customer.id); return { ...customer, jobs: list.length, completed: list.filter((job) => job.status === 'completed' || job.status === 'delivered').length } }).filter((customer) => customer.jobs > 0).sort((a, b) => b.jobs - a.jobs)
  const stockMovements = transactions.filter((transaction) => inRange(transaction.createdAt, effectiveDates.from, effectiveDates.to))
  const completionData = [{ name: 'Completed', value: completed.length }, { name: 'Active', value: active.length }]
  const paymentData = [{ name: 'Paid', value: paid }, { name: 'Outstanding', value: outstanding }]
  const trends = useMemo(() => {
    const buckets = new Map<string, { created: number; completed: number }>()
    filteredJobs.forEach((job) => {
      const key = job.createdAt.slice(0, 7)
      const current = buckets.get(key) ?? { created: 0, completed: 0 }
      current.created += 1
      if (job.completedAt) current.completed += 1
      buckets.set(key, current)
    })
    return [...buckets.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, values]) => ({ month, ...values }))
  }, [filteredJobs])
  const machineTurnaround = machineData.map((machine) => {
    const list = filteredJobs.filter((job) => job.machineId === machines.find((item) => item.name === machine.name)?.id && (job.completedAt || job.status === 'delivered'))
    const days = list.map((job) => (new Date(job.completedAt ?? job.updatedAt).getTime() - new Date(job.createdAt).getTime()) / 86400000)
    return { name: machine.name, days: days.length ? Number((days.reduce((sum, day) => sum + day, 0) / days.length).toFixed(1)) : 0 }
  })
  const customerVolume = customerData.slice(0, 8).map((customer) => ({ name: customer.name, jobs: customer.jobs }))
  const customerTypeData = [{ name: 'Regular', value: customers.filter((customer) => customer.type === 'regular').length }, { name: 'One-time', value: customers.filter((customer) => customer.type === 'one_time').length }]
  const inventoryData = inventory.map((item) => ({ name: item.name, received: stockMovements.filter((movement) => movement.inventoryItemId === item.id && movement.type === 'stock_in').reduce((sum, movement) => sum + movement.quantity, 0), issued: stockMovements.filter((movement) => movement.inventoryItemId === item.id && movement.type === 'stock_out').reduce((sum, movement) => sum + movement.quantity, 0) })).filter((item) => item.received || item.issued).slice(0, 10)
  const billingTypeData = ['individual', 'daily', 'periodic'].map((type) => ({ name: type, value: issuedInvoices.filter((invoice) => invoice.billingType === type).reduce((sum, invoice) => sum + invoice.totalAmount, 0) }))
  const invoicePaymentData = ['paid', 'partial', 'unpaid'].map((paymentStatus) => ({ name: paymentStatus, value: issuedInvoices.filter((invoice) => { const allocated = allocations.filter((allocation) => allocation.invoiceId === invoice.id).reduce((sum, allocation) => sum + allocation.amount, 0); return paymentStatus === 'paid' ? allocated >= invoice.totalAmount : paymentStatus === 'partial' ? allocated > 0 && allocated < invoice.totalAmount : allocated === 0 }).length }))

  return <main className="min-w-0 space-y-4 pb-6">
    <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase"><BarChart3 className="size-4 text-primary" /> Performance and analytics</div><h1 className="mt-1 text-2xl font-bold tracking-tight">Reports &amp; Analytics</h1><p className="mt-1 text-sm text-muted-foreground">Monitor operational performance, financial health and inventory activity.</p></div><DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline"><Download className="size-4" /> Export report</Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem onClick={downloadCsv}><FileText className="size-4" /> Export CSV</DropdownMenuItem><DropdownMenuItem onClick={downloadExcel}><FileSpreadsheet className="size-4" /> Export Excel</DropdownMenuItem></DropdownMenuContent></DropdownMenu></header>

    <section className="flex flex-wrap items-center gap-2 rounded-xl border bg-card p-2 shadow-sm"><div className="flex min-w-0 flex-1 gap-1 overflow-x-auto">{tabs.filter((item) => item.id !== 'billing').map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => setTab(id)} className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${tab === id ? 'bg-[#e4f2ec] text-[#247B63]' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}><Icon className="size-4" />{label}</button>)}{user.role === 'super_admin' && <button type="button" onClick={() => setTab('billing')} className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${tab === 'billing' ? 'bg-[#e4f2ec] text-[#247B63]' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}><IndianRupee className="size-4" />Billing &amp; Collections</button>}</div></section>

    <section className="flex flex-wrap items-center gap-2 rounded-xl border bg-card p-3 shadow-sm"><div className="flex items-center gap-2 text-xs font-semibold"><CalendarDays className="size-4 text-primary" />Reporting period</div><Select value={preset} onValueChange={(value) => setPreset(value as DatePreset)}><SelectTrigger className="h-8 w-36"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All time</SelectItem><SelectItem value="today">Today</SelectItem><SelectItem value="yesterday">Yesterday</SelectItem><SelectItem value="7d">Last 7 days</SelectItem><SelectItem value="30d">Last 30 days</SelectItem><SelectItem value="month">This month</SelectItem><SelectItem value="last-month">Last month</SelectItem><SelectItem value="custom">Custom range</SelectItem></SelectContent></Select>{preset === 'custom' && <><Input aria-label="From date" type="date" value={from} onChange={(event) => setFrom(event.target.value)} className="h-8 w-36" /><Input aria-label="To date" type="date" value={to} onChange={(event) => setTo(event.target.value)} className="h-8 w-36" /></>}{tab !== 'inventory' && tab !== 'billing' && <Select value={customerId} onValueChange={setCustomerId}><SelectTrigger className="h-8 w-40"><SelectValue placeholder="All customers" /></SelectTrigger><SelectContent><SelectItem value="all">All customers</SelectItem>{customers.map((customer) => <SelectItem key={customer.id} value={customer.id}>{customer.name}</SelectItem>)}</SelectContent></Select>}{['jobs', 'machines'].includes(tab) && <Select value={machineId} onValueChange={setMachineId}><SelectTrigger className="h-8 w-36"><SelectValue placeholder="All machines" /></SelectTrigger><SelectContent><SelectItem value="all">All machines</SelectItem>{machines.map((machine) => <SelectItem key={machine.id} value={machine.id}>{machine.name}</SelectItem>)}</SelectContent></Select>}{tab === 'jobs' && <><Select value={status} onValueChange={(value) => setStatus(value as JobStatus | 'all')}><SelectTrigger className="h-32 w-36"><SelectValue placeholder="All statuses" /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem>{Object.entries(JOB_STATUS_LABELS).map(([key, label]) => <SelectItem key={key} value={key}>{label}</SelectItem>)}</SelectContent></Select><Select value={product} onValueChange={setProduct}><SelectTrigger className="h-8 w-36"><SelectValue placeholder="All products" /></SelectTrigger><SelectContent><SelectItem value="all">All products</SelectItem>{products.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select></>}{activeFilterCount > 0 && <span className="rounded-full bg-[#fce9df] px-2 py-1 text-[11px] font-medium text-[#b74a20]">{activeFilterCount} filters</span>}<Button variant="ghost" size="sm" onClick={reset}><RefreshCcw className="size-3.5" /> Reset</Button></section>

    {tab === 'overview' && (
      <div className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Total Jobs" value={filteredJobs.length} icon={FileText} />
          <Stat label="Completed Jobs" value={completed.length} icon={Activity} />
          <Stat label="Active Jobs" value={active.length} icon={Wrench} tone="orange" />
          <Stat label="Overdue Jobs" value={overdue.length} icon={Activity} tone="red" />
          {user.role === 'super_admin' && (
            <>
              <Stat label="Total Invoiced" value={formatCurrency(invoiced)} icon={IndianRupee} />
              <Stat label="Payments Received" value={formatCurrency(paid)} icon={IndianRupee} />
              <Stat label="Outstanding Dues" value={formatCurrency(outstanding)} icon={IndianRupee} tone="orange" />
              <Stat label="Collection Rate" value={invoiced ? `${Math.round((paid / invoiced) * 100)}%` : '0%'} icon={Activity} />
            </>
          )}
        </div>

        {/* Section A — Operational Analytics (65:35) */}
        <div className="grid gap-4 lg:grid-cols-[1.85fr_1fr]">
          <ChartCard title="Job Creation vs Completion" subtitle="Monthly throughput trend" metric={`${completed.length} done`} heightClass="h-[290px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e5df" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#78837f' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#78837f' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line dataKey="created" name="Created" stroke="#e96532" strokeWidth={2} dot={{ r: 3 }} />
                <Line dataKey="completed" name="Completed" stroke="#267d68" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <Card className="flex flex-col overflow-hidden">
            <CardHeader className="flex-row items-center justify-between gap-2 border-b bg-muted/20 py-3">
              <div className="min-w-0">
                <CardTitle className="truncate text-sm font-medium">Completion Distribution</CardTitle>
                <p className="mt-0.5 truncate text-[11px] text-muted-foreground">Completed vs. active</p>
              </div>
              <span className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums">{filteredJobs.length} total</span>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-between p-5">
              <div className="relative h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={completionData} dataKey="value" nameKey="name" innerRadius={56} outerRadius={78} paddingAngle={3}>
                      {completionData.map((entry, index) => <Cell key={entry.name} fill={index ? '#e96532' : '#267d68'} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-semibold tabular-nums">
                    {filteredJobs.length ? `${Math.round((completed.length / filteredJobs.length) * 100)}%` : '0%'}
                  </span>
                  <span className="text-[11px] text-muted-foreground">Completed</span>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 border-t pt-3 text-xs">
                <div className="flex items-center justify-between rounded-lg bg-muted/30 px-3 py-2">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <span className="size-2 rounded-full bg-[#267d68]" />
                    Completed
                  </span>
                  <span className="font-semibold tabular-nums">{completed.length}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-muted/30 px-3 py-2">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <span className="size-2 rounded-full bg-[#e96532]" />
                    Active
                  </span>
                  <span className="font-semibold tabular-nums">{active.length}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Section B — Production Analytics (50:50) */}
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard title="Jobs by Lifecycle Status" subtitle="All 7 lifecycle stages" metric={`${filteredJobs.length} jobs`} heightClass="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e5df" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#78837f' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#78837f' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="jobs" fill="#e96532" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Machine Workload" subtitle="Assigned jobs per printer" metric={`${machines.length} machines`} heightClass="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={machineData}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e0e5df" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#78837f' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" width={110} tick={{ fontSize: 11, fill: '#78837f' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="jobs" fill="#267d68" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Section C — Financial Analytics */}
        {user.role === 'super_admin' && (() => {
          const collectedPct = invoiced > 0 ? Math.min(100, Math.round((paid / invoiced) * 100)) : 0
          const outstandingPct = invoiced > 0 ? Math.max(0, 100 - collectedPct) : 0
          return (
            <Card className="overflow-hidden">
              <CardHeader className="flex-row items-center justify-between gap-2 border-b bg-muted/20 py-3">
                <div>
                  <CardTitle className="text-sm font-medium">Financial Summary</CardTitle>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">Invoiced vs. collected and outstanding amounts</p>
                </div>
                <span className="text-xs font-medium text-[#267d68] tabular-nums">{collectedPct}% collected</span>
              </CardHeader>
              <CardContent className="space-y-4 p-5">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Total Invoiced</p>
                    <p className="mt-1 text-lg font-semibold tabular-nums">{formatCurrency(invoiced)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Collected Amount</p>
                    <p className="mt-1 text-lg font-semibold text-[#267d68] tabular-nums">{formatCurrency(paid)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Outstanding Amount</p>
                    <p className="mt-1 text-lg font-semibold text-[#e96532] tabular-nums">{formatCurrency(outstanding)}</p>
                  </div>
                </div>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted flex">
                  {collectedPct > 0 && (
                    <div className="h-full bg-[#267d68]" style={{ width: `${collectedPct}%` }} />
                  )}
                  {outstandingPct > 0 && (
                    <div className="h-full bg-[#e96532]" style={{ width: `${outstandingPct}%` }} />
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-5 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-[#267d68]" />
                    Collected ({collectedPct}%)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-[#e96532]" />
                    Outstanding ({outstandingPct}%)
                  </span>
                </div>
              </CardContent>
            </Card>
          )
        })()}
      </div>
    )}

    {tab === 'overview' && <OverviewExtras jobs={filteredJobs} customerName={customerName} onOpenReport={setTab} />}
    {tab !== 'overview' && <><ReportTabKpis tab={tab} jobs={filteredJobs.length} active={active.length} completed={completed.length} delivered={filteredJobs.filter((job) => job.status === 'delivered').length} overdue={overdue.length} machines={machines.length} assigned={machineData.reduce((sum, item) => sum + item.jobs, 0)} customerCount={customerData.length} customerJobs={customerData.reduce((sum, item) => sum + item.jobs, 0)} inventoryCount={inventory.length} lowStock={inventory.filter((item) => item.currentStock > 0 && item.currentStock <= item.minimumStock).length} outOfStock={inventory.filter((item) => item.currentStock <= 0).length} stockTransactions={stockMovements.length} invoiced={invoiced} paid={paid} outstanding={outstanding} /><ReportTabVisuals tab={tab} statusData={statusData} trends={trends} machineData={machineData} machineTurnaround={machineTurnaround} customerVolume={customerVolume} customerTypeData={customerTypeData} inventoryData={inventoryData} billingTypeData={billingTypeData} invoicePaymentData={invoicePaymentData} /></>}
    {tab === 'jobs' && <ReportCard title="Job performance" icon={FileText}><div className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Job ID</TableHead><TableHead>Customer</TableHead><TableHead>Machine</TableHead><TableHead>Status</TableHead><TableHead>Created</TableHead><TableHead>Due</TableHead></TableRow></TableHeader><TableBody>{filteredJobs.map((job) => <TableRow key={job.id} className={job.status !== 'completed' && job.status !== 'delivered' && job.dueDate < new Date().toISOString() ? 'bg-red-50/50' : ''}><TableCell className="font-mono text-xs text-primary">{job.jobNumber}</TableCell><TableCell>{customerName(job.customerId)}</TableCell><TableCell>{machineName(job.machineId)}</TableCell><TableCell><StatusBadge status={job.status} /></TableCell><TableCell>{formatDate(job.createdAt)}</TableCell><TableCell>{formatDate(job.dueDate)}</TableCell></TableRow>)}{!filteredJobs.length && <Empty colSpan={6} label="No jobs match the filters." />}</TableBody></Table></div></ReportCard>}

    {tab === 'machines' && <ReportCard title="Machine performance" icon={Wrench}><Table><TableHeader><TableRow><TableHead>Machine</TableHead><TableHead className="text-right">Assigned jobs</TableHead><TableHead className="text-right">Completed</TableHead><TableHead className="text-right">Active</TableHead><TableHead>Completion rate</TableHead></TableRow></TableHeader><TableBody>{machineData.map((machine) => <TableRow key={machine.name}><TableCell className="font-medium">{machine.name}</TableCell><TableCell className="text-right">{machine.jobs}</TableCell><TableCell className="text-right text-[#247B63]">{machine.completed}</TableCell><TableCell className="text-right">{machine.active}</TableCell><TableCell><div className="flex items-center gap-2"><div className="h-2 w-24 rounded-full bg-muted"><div className="h-2 rounded-full bg-[#247B63]" style={{ width: `${machine.rate}%` }} /></div><span className="text-xs">{machine.jobs ? `${machine.rate}%` : 'N/A'}</span></div></TableCell></TableRow>)}</TableBody></Table></ReportCard>}

    {tab === 'customers' && <ReportCard title="Customer activity and performance" icon={Users}><Table><TableHeader><TableRow><TableHead>Customer</TableHead><TableHead>Type</TableHead><TableHead className="text-right">Jobs</TableHead><TableHead className="text-right">Completed</TableHead>{user.role === 'super_admin' && <TableHead className="text-right">Invoiced</TableHead>}</TableRow></TableHeader><TableBody>{customerData.map((customer) => <TableRow key={customer.id} className="cursor-pointer" onClick={() => navigate(`/customers/${customer.id}`)}><TableCell className="font-medium">{customer.name}</TableCell><TableCell className="capitalize">{customer.type.replace('_', ' ')}</TableCell><TableCell className="text-right">{customer.jobs}</TableCell><TableCell className="text-right text-[#247B63]">{customer.completed}</TableCell>{user.role === 'super_admin' && <TableCell className="text-right">{formatCurrency(issuedInvoices.filter((invoice) => invoice.customerId === customer.id).reduce((sum, invoice) => sum + invoice.totalAmount, 0))}</TableCell>}</TableRow>)}{!customerData.length && <Empty colSpan={5} label="No customer activity in this period." />}</TableBody></Table></ReportCard>}

    {tab === 'inventory' && <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]"><div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1"><Stat label="Total materials" value={inventory.length} icon={Boxes} /><Stat label="Low-stock materials" value={inventory.filter((item) => item.currentStock > 0 && item.currentStock <= item.minimumStock).length} icon={Package} tone="orange" /><Stat label="Out of stock" value={inventory.filter((item) => item.currentStock <= 0).length} icon={Package} tone="red" /></div><ReportCard title="Stock movement history" icon={Package}><Table><TableHeader><TableRow><TableHead>Material</TableHead><TableHead>Movement</TableHead><TableHead className="text-right">Quantity</TableHead><TableHead>Date</TableHead></TableRow></TableHeader><TableBody>{stockMovements.map((movement) => <TableRow key={movement.id}><TableCell>{inventory.find((item) => item.id === movement.inventoryItemId)?.name ?? movement.inventoryItemId}</TableCell><TableCell className="capitalize">{movement.type.replace('_', ' ')}</TableCell><TableCell className="text-right">{movement.quantity}</TableCell><TableCell>{formatDate(movement.createdAt)}</TableCell></TableRow>)}{!stockMovements.length && <Empty colSpan={4} label="No stock movements in this period." />}</TableBody></Table></ReportCard></div>}

    {tab === 'billing' && user.role === 'super_admin' && <><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Stat label="Total invoiced" value={formatCurrency(invoiced)} icon={IndianRupee} /><Stat label="Payments received" value={formatCurrency(paid)} icon={IndianRupee} /><Stat label="Outstanding dues" value={formatCurrency(outstanding)} icon={IndianRupee} tone="orange" /><Stat label="Collection rate" value={invoiced ? `${Math.round(paid / invoiced * 100)}%` : 'N/A'} icon={Activity} /></div><ReportCard title="Invoice summary" icon={IndianRupee}><Table><TableHeader><TableRow><TableHead>Invoice</TableHead><TableHead>Customer</TableHead><TableHead>Type</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Total</TableHead></TableRow></TableHeader><TableBody>{issuedInvoices.map((invoice) => <TableRow key={invoice.id}><TableCell className="font-mono text-xs">{invoice.invoiceNumber}</TableCell><TableCell>{customerName(invoice.customerId)}</TableCell><TableCell>{invoice.invoiceType === 'gst' ? 'GST' : 'Non-GST'}</TableCell><TableCell>Issued</TableCell><TableCell className="text-right font-medium">{formatCurrency(invoice.totalAmount)}</TableCell></TableRow>)}{!issuedInvoices.length && <Empty colSpan={5} label="No issued invoices in this period." />}</TableBody></Table></ReportCard></>}

    <footer className="flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-xs text-muted-foreground"><span>Quality Digital Signs · PrintFlow</span><span>Operational and financial reporting</span></footer>
  </main>
}

function ReportCard({ title, icon: Icon, children }: { title: string; icon: LucideIcon; children: ReactNode }) {
  return <Card className="overflow-hidden shadow-sm"><CardHeader className="flex-row items-center gap-2 border-b bg-muted/20 py-3"><Icon className="size-4 text-primary" /><CardTitle className="text-sm">{title}</CardTitle></CardHeader><CardContent className="p-0">{children}</CardContent></Card>
}

function ChartCard({ title, subtitle, metric, heightClass = 'h-[280px]', children }: { title: string; subtitle?: string; metric?: string; heightClass?: string; children: ReactNode }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex-row items-center justify-between gap-2 border-b bg-muted/20 py-3">
        <div className="min-w-0">
          <CardTitle className="truncate text-sm font-medium">{title}</CardTitle>
          {subtitle && <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{subtitle}</p>}
        </div>
        {metric && <span className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums">{metric}</span>}
      </CardHeader>
      <CardContent className={`${heightClass} p-5`}>{children}</CardContent>
    </Card>
  )
}

function OverviewExtras({ jobs, customerName, onOpenReport }: { jobs: Job[]; customerName: (id: string) => string; onOpenReport: (tab: Tab) => void }) {
  const recentJobs = [...jobs].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 5)
  return <div className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]"><Card className="overflow-hidden shadow-sm"><CardHeader className="border-b bg-muted/20 py-3"><CardTitle className="text-sm">Recent job activity</CardTitle></CardHeader><CardContent className="p-0">{recentJobs.length ? recentJobs.map((job) => <div key={job.id} className="flex items-center justify-between gap-3 border-b px-4 py-3 last:border-0"><div className="min-w-0"><p className="font-mono text-xs font-semibold text-primary">{job.jobNumber}</p><p className="truncate text-xs text-muted-foreground">{customerName(job.customerId)}</p></div><div className="text-right"><StatusBadge status={job.status} /><p className="mt-1 text-[11px] text-muted-foreground">{formatDate(job.updatedAt)}</p></div></div>) : <p className="p-5 text-sm text-muted-foreground">No recent job activity.</p>}</CardContent></Card><Card className="shadow-sm"><CardHeader className="border-b bg-muted/20 py-3"><CardTitle className="text-sm">Explore detailed reports</CardTitle></CardHeader><CardContent className="grid gap-2 p-4">{([['jobs', 'View job performance'], ['machines', 'View machine performance'], ['customers', 'View customer activity'], ['inventory', 'View inventory report'], ['billing', 'View billing report']] as [Tab, string][]).map(([id, label]) => <button key={id} type="button" onClick={() => onOpenReport(id)} className="flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors hover:border-primary/40 hover:bg-primary/[0.04]">{label}<span className="text-primary">→</span></button>)}</CardContent></Card></div>
}

function ReportTabKpis({ tab, jobs, active, completed, delivered, overdue, machines, assigned, customerCount, customerJobs, inventoryCount, lowStock, outOfStock, stockTransactions, invoiced, paid, outstanding }: { tab: Tab; jobs: number; active: number; completed: number; delivered: number; overdue: number; machines: number; assigned: number; customerCount: number; customerJobs: number; inventoryCount: number; lowStock: number; outOfStock: number; stockTransactions: number; invoiced: number; paid: number; outstanding: number }) {
  if (tab === 'jobs') return <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-6"><Stat label="Total jobs" value={jobs} icon={FileText} /><Stat label="Active jobs" value={active} icon={Wrench} tone="orange" /><Stat label="Completed jobs" value={completed} icon={Activity} /><Stat label="Delivered jobs" value={delivered} icon={Activity} /><Stat label="Overdue jobs" value={overdue} icon={Activity} tone="red" /><Stat label="Avg turnaround" value="N/A" icon={CalendarDays} /></div>
  if (tab === 'machines') return <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-6"><Stat label="Total machines" value={machines} icon={Wrench} /><Stat label="Assigned jobs" value={assigned} icon={FileText} /><Stat label="Completed jobs" value={completed} icon={Activity} /><Stat label="Active jobs" value={active} icon={Wrench} tone="orange" /><Stat label="Overdue jobs" value={overdue} icon={Activity} tone="red" /><Stat label="Completion rate" value={assigned ? `${Math.round(completed / assigned * 100)}%` : 'N/A'} icon={Activity} /></div>
  if (tab === 'customers') return <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Stat label="Total customers" value={customerCount} icon={Users} /><Stat label="Regular customers" value="—" icon={Users} /><Stat label="One-time customers" value="—" icon={Users} /><Stat label="Total customer jobs" value={customerJobs} icon={FileText} /></div>
  if (tab === 'inventory') return <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Stat label="Total materials" value={inventoryCount} icon={Boxes} /><Stat label="Low-stock materials" value={lowStock} icon={Package} tone="orange" /><Stat label="Out of stock" value={outOfStock} icon={Package} tone="red" /><Stat label="Stock transactions" value={stockTransactions} icon={Activity} /></div>
  return <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Stat label="Total invoiced" value={formatCurrency(invoiced)} icon={IndianRupee} /><Stat label="Payments received" value={formatCurrency(paid)} icon={IndianRupee} /><Stat label="Outstanding dues" value={formatCurrency(outstanding)} icon={IndianRupee} tone="orange" /><Stat label="Collection rate" value={invoiced ? `${Math.round(paid / invoiced * 100)}%` : 'N/A'} icon={Activity} /></div>
}

function ReportTabVisuals({ tab, statusData, trends, machineData, machineTurnaround, customerVolume, customerTypeData, inventoryData, billingTypeData, invoicePaymentData }: { tab: Tab; statusData: { name: string; jobs: number }[]; trends: { month: string; created: number; completed: number }[]; machineData: { name: string; jobs: number; completed: number; active: number }[]; machineTurnaround: { name: string; days: number }[]; customerVolume: { name: string; jobs: number }[]; customerTypeData: { name: string; value: number }[]; inventoryData: { name: string; received: number; issued: number }[]; billingTypeData: { name: string; value: number }[]; invoicePaymentData: { name: string; value: number }[] }) {
  const colors = ['#247B63', '#ED783E', '#16A34A', '#D97706']
  if (tab === 'jobs') return <div className="grid gap-4 lg:grid-cols-2"><ChartCard title="Jobs by lifecycle status"><ResponsiveContainer width="100%" height="100%"><BarChart data={statusData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 10 }} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="jobs" fill="#ED783E" /></BarChart></ResponsiveContainer></ChartCard><ChartCard title="Creation versus completion trends"><ResponsiveContainer width="100%" height="100%"><LineChart data={trends}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis allowDecimals={false} /><Tooltip /><Legend /><Line dataKey="created" name="Created" stroke="#ED783E" /><Line dataKey="completed" name="Completed" stroke="#247B63" /></LineChart></ResponsiveContainer></ChartCard></div>
  if (tab === 'machines') return <div className="grid gap-4 lg:grid-cols-2"><ChartCard title="Completed versus active by machine"><ResponsiveContainer width="100%" height="100%"><BarChart data={machineData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 10 }} /><YAxis allowDecimals={false} /><Tooltip /><Legend /><Bar dataKey="completed" fill="#247B63" /><Bar dataKey="active" fill="#ED783E" /></BarChart></ResponsiveContainer></ChartCard><ChartCard title="Average turnaround by machine"><ResponsiveContainer width="100%" height="100%"><BarChart layout="vertical" data={machineTurnaround}><CartesianGrid strokeDasharray="3 3" /><XAxis type="number" /><YAxis dataKey="name" type="category" width={90} tick={{ fontSize: 10 }} /><Tooltip /><Bar dataKey="days" name="Days" fill="#247B63" /></BarChart></ResponsiveContainer></ChartCard></div>
  if (tab === 'customers') return <div className="grid gap-4 lg:grid-cols-2"><ChartCard title="Customer order volume"><ResponsiveContainer width="100%" height="100%"><BarChart layout="vertical" data={customerVolume}><CartesianGrid strokeDasharray="3 3" /><XAxis type="number" allowDecimals={false} /><YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 10 }} /><Tooltip /><Bar dataKey="jobs" fill="#247B63" /></BarChart></ResponsiveContainer></ChartCard><ChartCard title="Regular versus one-time customers"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={customerTypeData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={78}>{customerTypeData.map((entry, index) => <Cell key={entry.name} fill={colors[index]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer></ChartCard></div>
  if (tab === 'inventory') return <div className="grid gap-4 lg:grid-cols-2"><ChartCard title="Stock received versus issued"><ResponsiveContainer width="100%" height="100%"><BarChart data={inventoryData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 10 }} /><YAxis allowDecimals={false} /><Tooltip /><Legend /><Bar dataKey="received" fill="#247B63" /><Bar dataKey="issued" fill="#ED783E" /></BarChart></ResponsiveContainer></ChartCard><ChartCard title="Material consumption"><ResponsiveContainer width="100%" height="100%"><BarChart layout="vertical" data={inventoryData}><CartesianGrid strokeDasharray="3 3" /><XAxis type="number" /><YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 10 }} /><Tooltip /><Bar dataKey="issued" name="Issued" fill="#ED783E" /></BarChart></ResponsiveContainer></ChartCard></div>
  if (tab === 'billing') return <div className="grid gap-4 lg:grid-cols-2"><ChartCard title="Paid, partially paid and unpaid invoices"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={invoicePaymentData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={78}>{invoicePaymentData.map((entry, index) => <Cell key={entry.name} fill={colors[index]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer></ChartCard><ChartCard title="Billing type values"><ResponsiveContainer width="100%" height="100%"><BarChart data={billingTypeData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="value" fill="#247B63" /></BarChart></ResponsiveContainer></ChartCard></div>
  return null
}

function Empty({ colSpan, label }: { colSpan: number; label: string }) {
  return <TableRow><TableCell colSpan={colSpan} className="h-24 text-center text-sm text-muted-foreground">{label}</TableCell></TableRow>
}
