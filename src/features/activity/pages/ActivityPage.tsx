import { useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Activity, Clock3, Database, ShieldCheck } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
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
    <main className="min-w-0 space-y-6 pb-6">
      <div className="flex items-center gap-2"><Activity className="size-4 text-primary" /><span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Audit trail</span></div>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Activity &amp; audit logs</h1>
      <p className="mt-2 text-sm text-muted-foreground">Review the changes and actions recorded across the workspace.</p>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { icon: Clock3, label: 'Visible events', value: filtered.length, color: 'bg-[#e8efff] text-[#2563eb]' },
          { icon: Database, label: 'Entity types', value: new Set(filtered.map((entry) => entry.entity)).size, color: 'bg-[#fce9df] text-[#b74a20]' },
          { icon: ShieldCheck, label: 'Protected events', value: filtered.filter((entry) => entry.sensitive).length, color: 'bg-[#e4f2ec] text-[#267d68]' },
        ].map(({ icon: Icon, label, value, color }) => <Card key={label} className="shadow-sm"><CardContent className="flex items-center gap-3 p-4"><div className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${color}`}><Icon className="size-5" /></div><div><p className="text-2xl font-bold tabular-nums">{value}</p><p className="text-xs text-muted-foreground">{label}</p></div></CardContent></Card>)}
      </div>
      <Card className="overflow-hidden shadow-sm">
        <CardHeader className="flex-row flex-wrap items-end justify-between gap-3 border-b bg-muted/20"><div><CardTitle className="text-base">Activity history</CardTitle><p className="mt-1 text-xs text-muted-foreground">Search and filter events by actor, action, entity or date.</p></div><div className="flex flex-wrap gap-2"><Input placeholder="Search actor, action or entity" value={search} onChange={(event) => setSearch(event.target.value)} className="w-56" /><Select value={entity} onValueChange={setEntity}><SelectTrigger className="h-8 min-w-32 bg-background"><SelectValue placeholder="All entities" /></SelectTrigger><SelectContent><SelectItem value="all">All entities</SelectItem>{['job','machine','customer','inventory','pricing','invoice','payment','ledger','team','settings'].map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select><Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} className="w-36" /></div></CardHeader>
        <CardContent className="px-0"><Table><TableHeader><TableRow><TableHead>Timestamp</TableHead><TableHead>Actor</TableHead><TableHead>Action</TableHead><TableHead>Entity</TableHead><TableHead>Before</TableHead><TableHead>After</TableHead></TableRow></TableHeader><TableBody>{filtered.map((entry) => <TableRow key={entry.id}><TableCell>{formatDateTime(entry.timestamp)}</TableCell><TableCell>{entry.actorName}</TableCell><TableCell>{entry.action}</TableCell><TableCell>{entry.entity} · {entry.entityId}</TableCell><TableCell>{entry.previousValue ?? '—'}</TableCell><TableCell>{entry.newValue ?? '—'}</TableCell></TableRow>)}{filtered.length === 0 && <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground">No activity matches the filters.</TableCell></TableRow>}</TableBody></Table></CardContent>
      </Card>
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t pt-4"><p className="text-xs text-muted-foreground">Quality Digital Signs · PrintFlow</p><p className="text-xs text-muted-foreground">Workspace audit history.</p></footer>
    </main>
  )
}
