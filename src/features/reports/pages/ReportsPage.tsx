import { useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Download, FileSpreadsheet } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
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

  const machineData = useMemo(() => machines.map((machine) => ({
    name: machine.name,
    jobs: filteredJobs.filter((job) => job.machineId === machine.id).length,
  })), [machines, filteredJobs])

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
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Performance and analytics</p><h1 className="mt-1 font-heading text-2xl font-bold">Reports</h1></div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportJobsCsv}><Download className="size-4" /> CSV</Button>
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
        ].map(([label, value]) => <Card key={label}><CardContent className="pt-4"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-2 text-xl font-bold">{value}</p></CardContent></Card>)}
      </div>

      <Card>
        <CardHeader><CardTitle>Filters</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <select className="h-8 rounded-lg border bg-background px-2 text-sm" value={customerId} onChange={(event) => setCustomerId(event.target.value)}><option value="all">All customers</option>{customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}</select>
          <select className="h-8 rounded-lg border bg-background px-2 text-sm" value={machineId} onChange={(event) => setMachineId(event.target.value)}><option value="all">All machines</option>{machines.map((machine) => <option key={machine.id} value={machine.id}>{machine.name}</option>)}</select>
          <select className="h-8 rounded-lg border bg-background px-2 text-sm" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option>{Object.entries(JOB_STATUS_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
          <Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} className="w-36" />
          <Input type="date" value={to} onChange={(event) => setTo(event.target.value)} className="w-36" />
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card><CardHeader><CardTitle>Jobs by status</CardTitle></CardHeader><CardContent className="h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={statusData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="jobs" fill="#E96532" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></CardContent></Card>
        <Card><CardHeader><CardTitle>Jobs by machine</CardTitle></CardHeader><CardContent className="h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={machineData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="jobs" fill="#267D68" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></CardContent></Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card><CardHeader><CardTitle>Job report</CardTitle></CardHeader><CardContent className="px-0"><Table><TableHeader><TableRow><TableHead>Job</TableHead><TableHead>Customer</TableHead><TableHead>Status</TableHead><TableHead>Due</TableHead></TableRow></TableHeader><TableBody>{filteredJobs.slice(0, 12).map((job) => <TableRow key={job.id}><TableCell>{job.jobNumber}</TableCell><TableCell>{customers.find((customer) => customer.id === job.customerId)?.name ?? job.customerId}</TableCell><TableCell>{JOB_STATUS_LABELS[job.status]}</TableCell><TableCell>{formatDate(job.dueDate)}</TableCell></TableRow>)}{filteredJobs.length === 0 && <TableRow><TableCell colSpan={4} className="h-20 text-center text-muted-foreground">No jobs match the filters.</TableCell></TableRow>}</TableBody></Table></CardContent></Card>
        <Card><CardHeader><CardTitle>Stock movement</CardTitle></CardHeader><CardContent className="px-0"><Table><TableHeader><TableRow><TableHead>Material</TableHead><TableHead>Movement</TableHead><TableHead>Quantity</TableHead><TableHead>Balance</TableHead></TableRow></TableHeader><TableBody>{transactions.slice(0, 12).map((transaction) => { const item = inventory.find((entry) => entry.id === transaction.inventoryItemId); return <TableRow key={transaction.id}><TableCell>{item?.name ?? transaction.inventoryItemId}</TableCell><TableCell>{transaction.type.replace('_', ' ')}</TableCell><TableCell>{transaction.quantity}</TableCell><TableCell>{transaction.newStock}</TableCell></TableRow> })}{transactions.length === 0 && <TableRow><TableCell colSpan={4} className="h-20 text-center text-muted-foreground">No stock movements recorded.</TableCell></TableRow>}</TableBody></Table></CardContent></Card>
      </div>
    </div>
  )
}
