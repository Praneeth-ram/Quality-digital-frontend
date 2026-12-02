import { useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { useAuthStore } from '@/stores/authStore'
import { useActivityStore } from '@/stores/activityStore'
import { useJobStore } from '@/stores/jobStore'
import { useInventoryStore } from '@/stores/inventoryStore'
import { useFinanceStore } from '@/stores/financeStore'
import { formatDateTime } from '@/lib/formatters'
import type { ActivityEntry } from '@/features/activity/types/activitytypes'

export default function ActivityPage() {
  const user = useAuthStore((state) => state.user)
  const customEntries = useActivityStore((state) => state.customEntries)
  const jobs = useJobStore((state) => state.jobs)
  const transactions = useInventoryStore((state) => state.transactions)
  const billingAuditHistory = useFinanceStore((state) => state.billingAuditHistory)
  const payments = useFinanceStore((state) => state.payments)
  const [search, setSearch] = useState('')
  const [entity, setEntity] = useState('all')
  const [from, setFrom] = useState('')

  const entries = useMemo<ActivityEntry[]>(() => {
    const derived: ActivityEntry[] = [...customEntries]
    for (const job of jobs) {
      for (const change of job.statusHistory) {
        derived.push({
          id: `job-status-${change.id}`,
          actorId: change.changedBy,
          actorName: change.changedBy,
          action: 'Job status changed',
          entity: 'job',
          entityId: job.id,
          timestamp: change.changedAt,
          previousValue: change.previousStatus ?? undefined,
          newValue: change.newStatus,
          sensitive: false,
        })
      }
    }
    for (const transaction of transactions) {
      derived.push({
        id: `inventory-${transaction.id}`,
        actorId: transaction.performedBy,
        actorName: transaction.performedBy,
        action: `Inventory ${transaction.type}`,
        entity: 'inventory',
        entityId: transaction.inventoryItemId,
        timestamp: transaction.createdAt,
        previousValue: String(transaction.previousStock),
        newValue: String(transaction.newStock),
        sensitive: false,
      })
    }
    for (const audit of billingAuditHistory) {
      derived.push({
        id: `invoice-audit-${audit.id}`,
        actorId: audit.performedBy,
        actorName: audit.performedBy,
        action: audit.action,
        entity: 'invoice',
        entityId: audit.invoiceId,
        timestamp: audit.performedAt,
        sensitive: true,
      })
    }
    for (const payment of payments) {
      derived.push({
        id: `payment-${payment.id}`,
        actorId: 'USR-001',
        actorName: 'Financial user',
        action: 'Payment recorded',
        entity: 'payment',
        entityId: payment.id,
        timestamp: payment.receivedAt,
        newValue: String(payment.amount),
        sensitive: true,
      })
    }
    if (user?.role !== 'super_admin') {
      return derived.filter((entry) => !entry.sensitive)
    }
    return derived.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    )
  }, [customEntries, jobs, transactions, billingAuditHistory, payments, user?.role])

  const filtered = useMemo(() => entries.filter((entry) => {
    const haystack = `${entry.actorName} ${entry.action} ${entry.entity} ${entry.entityId}`.toLowerCase()
    if (search && !haystack.includes(search.toLowerCase())) return false
    if (entity !== 'all' && entry.entity !== entity) return false
    if (from && entry.timestamp.slice(0, 10) < from) return false
    return true
  }), [entries, search, entity, from])

  if (!user) return <Navigate to="/login" replace />
  if (!user.isActive) return <Navigate to="/unauthorized" replace />

  return (
    <div className="space-y-6">
      <header><p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Audit trail</p><h1 className="mt-1 font-heading text-2xl font-bold">Activity & Audit Logs</h1></header>
      <Card>
        <CardHeader className="flex-row flex-wrap items-end justify-between gap-3"><CardTitle>Activity history</CardTitle><div className="flex flex-wrap gap-2"><Input placeholder="Search actor, action or entity" value={search} onChange={(event) => setSearch(event.target.value)} className="w-56" /><select className="h-8 rounded-lg border bg-background px-2 text-sm" value={entity} onChange={(event) => setEntity(event.target.value)}><option value="all">All entities</option>{['job','machine','customer','inventory','pricing','invoice','payment','ledger','team','settings'].map((value) => <option key={value} value={value}>{value}</option>)}</select><Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} className="w-36" /></div></CardHeader>
        <CardContent className="px-0"><Table><TableHeader><TableRow><TableHead>Timestamp</TableHead><TableHead>Actor</TableHead><TableHead>Action</TableHead><TableHead>Entity</TableHead><TableHead>Before</TableHead><TableHead>After</TableHead></TableRow></TableHeader><TableBody>{filtered.map((entry) => <TableRow key={entry.id}><TableCell>{formatDateTime(entry.timestamp)}</TableCell><TableCell>{entry.actorName}</TableCell><TableCell>{entry.action}</TableCell><TableCell>{entry.entity} · {entry.entityId}</TableCell><TableCell>{entry.previousValue ?? '—'}</TableCell><TableCell>{entry.newValue ?? '—'}</TableCell></TableRow>)}{filtered.length === 0 && <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground">No activity matches the filters.</TableCell></TableRow>}</TableBody></Table></CardContent>
      </Card>
    </div>
  )
}
