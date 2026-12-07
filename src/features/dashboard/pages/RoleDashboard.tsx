import { Navigate, useNavigate } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, ClipboardList, Clock3, PackageCheck, Printer, Truck, Users } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import StatusBadge from '@/components/shared/StatusBadge'
import { useAuthStore } from '@/stores/authStore'
import { useJobStore } from '@/stores/jobStore'
import { useCustomerStore } from '@/stores/customerStore'
import { useMachineStore } from '@/stores/machineStore'
import { formatDate, formatDateTime } from '@/lib/formatters'

const closedStatuses = ['completed', 'delivered']

export default function RoleDashboard() {
  const user = useAuthStore((state) => state.user)
  const jobs = useJobStore((state) => state.jobs)
  const customers = useCustomerStore((state) => state.customers)
  const machines = useMachineStore((state) => state.machines)
  const navigate = useNavigate()

  if (!user) return <Navigate to="/login" replace />

  if (user.role === 'super_admin') {
    return <Navigate to="/owner-dashboard" replace />
  }

  if (user.role === 'operator') {
    const assigned = jobs.filter((job) => job.operatorId === user.id)
    const active = assigned.filter((job) => !closedStatuses.includes(job.status))
    const completed = assigned.filter((job) => job.status === 'completed' || job.status === 'delivered')
    const today = new Date().toISOString().slice(0, 10)
    const dueToday = active.filter((job) => job.dueDate.slice(0, 10) === today)
    const overdue = active.filter((job) => job.dueDate.slice(0, 10) < today)
    const currentJob = active.find((job) => job.status === 'processing') ?? active.find((job) => job.status === 'accepted')
    const queue = [...active].sort((first, second) => new Date(first.dueDate).getTime() - new Date(second.dueDate).getTime()).slice(0, 8)

    return (
      <main className="min-w-0 space-y-6 pb-6">
        <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Operator workspace</p>
            <h1 className="mt-1 font-heading text-2xl font-bold">Welcome back, {user.name.split(' ')[0]}</h1>
            <p className="mt-1 text-sm text-muted-foreground">Your assigned production work for today.</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground"><span className="size-2 rounded-full bg-[#247b63]" /> Production floor operational</div>
        </header>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <OperatorStat label="Assigned jobs" value={assigned.length} icon={ClipboardList} />
          <OperatorStat label="In progress" value={active.length} icon={Printer} tone="orange" />
          <OperatorStat label="Due today" value={dueToday.length} icon={Clock3} tone={overdue.length ? 'red' : 'orange'} />
          <OperatorStat label="Completed jobs" value={completed.length} icon={CheckCircle2} tone="green" />
        </div>

        {(overdue.length > 0 || active.some((job) => job.status === 'assigned')) && (
          <Card className="border-[#f2c7b5] bg-[#fffaf7] shadow-sm">
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#fce9df] text-[#b74a20]"><AlertTriangle className="size-5" /></div>
                <div><p className="font-semibold">Needs attention</p><p className="mt-1 text-xs text-muted-foreground">{overdue.length > 0 ? `${overdue.length} overdue job${overdue.length === 1 ? '' : 's'}` : 'Assigned jobs are waiting for acceptance.'}</p></div>
              </div>
              <Button variant="outline" onClick={() => navigate('/production')}>View production queue</Button>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 lg:grid-cols-[1.05fr_1.95fr]">
          <Card className="shadow-sm">
            <CardHeader className="border-b bg-muted/20"><CardTitle className="text-sm">Current job</CardTitle></CardHeader>
            <CardContent className="p-5">
              {currentJob ? <><div className="flex items-start justify-between gap-3"><div><p className="font-mono text-xs text-primary">{currentJob.jobNumber}</p><h2 className="mt-1 font-semibold">{currentJob.title}</h2></div><StatusBadge status={currentJob.status} /></div><div className="mt-5 space-y-3 text-xs"><div className="flex justify-between gap-3"><span className="text-muted-foreground">Customer</span><span className="font-medium">{customers.find((customer) => customer.id === currentJob.customerId)?.name ?? 'Unknown'}</span></div><div className="flex justify-between gap-3"><span className="text-muted-foreground">Machine</span><span className="font-medium">{machines.find((machine) => machine.id === currentJob.machineId)?.name ?? 'Not assigned'}</span></div><div className="flex justify-between gap-3"><span className="text-muted-foreground">Due</span><span className="font-medium">{formatDate(currentJob.dueDate)}</span></div></div><Button className="mt-5 w-full" onClick={() => navigate('/production')}>Open production floor</Button></> : <div className="py-6 text-center"><PackageCheck className="mx-auto size-8 text-[#247b63]" /><p className="mt-3 text-sm font-semibold">No job currently in production</p><p className="mt-1 text-xs text-muted-foreground">Select a job from your queue to begin.</p></div>}
            </CardContent>
          </Card>

          <Card className="overflow-hidden shadow-sm">
            <CardHeader className="border-b bg-muted/20"><div className="flex items-center justify-between gap-3"><CardTitle className="text-sm">My production queue</CardTitle><Button variant="ghost" size="sm" onClick={() => navigate('/production')}>View all</Button></div></CardHeader>
            <CardContent className="p-0">{queue.length ? <div>{queue.map((job) => <button key={job.id} type="button" onClick={() => navigate('/production')} className="flex w-full items-center justify-between gap-3 border-b px-4 py-3 text-left transition-colors last:border-0 hover:bg-muted/40"><div className="min-w-0"><p className="font-mono text-xs font-semibold text-primary">{job.jobNumber}</p><p className="mt-1 truncate text-sm font-medium">{job.title}</p><p className="mt-1 text-xs text-muted-foreground">{customers.find((customer) => customer.id === job.customerId)?.name ?? 'Unknown customer'} · Due {formatDate(job.dueDate)}</p></div><StatusBadge status={job.status} /></button>)}</div> : <div className="p-8 text-center"><CheckCircle2 className="mx-auto size-8 text-[#247b63]" /><p className="mt-3 text-sm font-semibold">Queue clear</p><p className="mt-1 text-xs text-muted-foreground">You have no active production jobs.</p></div>}</CardContent>
          </Card>
        </div>

        <Card className="shadow-sm"><CardHeader className="border-b bg-muted/20"><CardTitle className="text-sm">Recently completed</CardTitle></CardHeader><CardContent className="divide-y p-0">{completed.slice(0, 5).map((job) => <div key={job.id} className="flex items-center justify-between gap-3 px-4 py-3"><div><p className="font-mono text-xs text-primary">{job.jobNumber}</p><p className="mt-1 text-xs text-muted-foreground">{job.title}</p></div><p className="text-xs text-muted-foreground">{formatDateTime(job.updatedAt)}</p></div>)}{completed.length === 0 && <p className="p-6 text-center text-sm text-muted-foreground">Completed jobs will appear here.</p>}</CardContent></Card>
      </main>
    )
  }

  return <AdminOverview jobs={jobs} customers={customers} machines={machines} navigate={navigate} />
}

function AdminOverview({ jobs, customers, machines, navigate }: { jobs: typeof useJobStore extends never ? never : ReturnType<typeof useJobStore.getState>['jobs']; customers: ReturnType<typeof useCustomerStore.getState>['customers']; machines: ReturnType<typeof useMachineStore.getState>['machines']; navigate: ReturnType<typeof useNavigate> }) {
  const today = new Date().toISOString().slice(0, 10)
  const active = jobs.filter((job) => !closedStatuses.includes(job.status))
  const overdue = active.filter((job) => job.dueDate.slice(0, 10) < today)
  const dueToday = active.filter((job) => job.dueDate.slice(0, 10) === today)
  const ready = jobs.filter((job) => job.status === 'completed')
  const assigned = jobs.filter((job) => job.machineId || job.operatorId)
  const recent = [...jobs].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 6)
  const activeMachines = machines.filter((machine) => machine.isActive).map((machine) => ({ machine, jobs: jobs.filter((job) => job.machineId === machine.id), }))

  return <main className="min-w-0 space-y-6 pb-6"><header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Administrative workspace</p><h1 className="mt-1 font-heading text-2xl font-bold">Operations Overview</h1><p className="mt-1 text-sm text-muted-foreground">Monitor jobs, production capacity, customers and deliveries.</p></div><span className="text-xs text-muted-foreground">{formatDate(new Date().toISOString())}</span></header>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><AdminStat label="Active jobs" value={active.length} icon={ClipboardList} tone="orange" /><AdminStat label="Due today" value={dueToday.length} icon={Clock3} tone="orange" /><AdminStat label="Overdue jobs" value={overdue.length} icon={AlertTriangle} tone="red" /><AdminStat label="Ready for delivery" value={ready.length} icon={PackageCheck} tone="green" /></div>
    {(overdue.length > 0 || jobs.some((job) => !job.machineId || !job.operatorId)) && <Card className="border-[#f2c7b5] bg-[#fffaf7] shadow-sm"><CardContent className="flex flex-wrap items-center justify-between gap-4 p-4"><div className="flex items-start gap-3"><div className="flex size-10 items-center justify-center rounded-lg bg-[#fce9df] text-[#b74a20]"><AlertTriangle className="size-5" /></div><div><p className="font-semibold">Needs attention</p><p className="mt-1 text-xs text-muted-foreground">{overdue.length ? `${overdue.length} overdue job${overdue.length === 1 ? '' : 's'}` : 'Some jobs still need machine or operator assignment.'}</p></div></div><Button variant="outline" onClick={() => navigate('/production')}>Review production queue</Button></CardContent></Card>}
    <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]"><Card className="overflow-hidden shadow-sm"><CardHeader className="border-b bg-muted/20"><div className="flex items-center justify-between gap-3"><CardTitle className="text-sm">Production workload</CardTitle><Button variant="ghost" size="sm" onClick={() => navigate('/production')}>Open floor</Button></div></CardHeader><CardContent className="p-0">{activeMachines.map(({ machine, jobs: machineJobs }) => { const activeJobs = machineJobs.filter((job) => !closedStatuses.includes(job.status)).length; return <div key={machine.id} className="flex items-center justify-between gap-3 border-b px-4 py-3 last:border-0"><div className="min-w-0"><p className="font-medium">{machine.name}</p><p className="mt-1 text-xs text-muted-foreground">{machineJobs.length} assigned · {activeJobs} active</p></div><span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${activeJobs ? 'bg-[#fce9df] text-[#b74a20]' : 'bg-[#e4f2ec] text-[#247b63]'}`}>{activeJobs ? 'Busy' : 'Available'}</span></div> })}{!activeMachines.length && <p className="p-6 text-center text-sm text-muted-foreground">No active machines available.</p>}</CardContent></Card><Card className="shadow-sm"><CardHeader className="border-b bg-muted/20"><CardTitle className="text-sm">Delivery readiness</CardTitle></CardHeader><CardContent className="p-5"><p className="text-3xl font-bold text-[#247b63]">{ready.length}</p><p className="mt-1 text-sm font-medium">Jobs ready for delivery</p><p className="mt-2 text-xs text-muted-foreground">Completed jobs awaiting customer handover.</p><Button className="mt-5 w-full" onClick={() => navigate('/deliveries')}>Open deliveries</Button></CardContent></Card></div>
    <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]"><Card className="overflow-hidden shadow-sm"><CardHeader className="border-b bg-muted/20"><CardTitle className="text-sm">Recent job activity</CardTitle></CardHeader><CardContent className="divide-y p-0">{recent.map((job) => <div key={job.id} className="flex items-center justify-between gap-3 px-4 py-3"><div><p className="font-mono text-xs text-primary">{job.jobNumber}</p><p className="mt-1 text-xs text-muted-foreground">{customers.find((customer) => customer.id === job.customerId)?.name ?? 'Unknown customer'}</p></div><div className="text-right"><StatusBadge status={job.status} /><p className="mt-1 text-[11px] text-muted-foreground">{formatDateTime(job.updatedAt)}</p></div></div>)}{!recent.length && <p className="p-6 text-center text-sm text-muted-foreground">No recent job activity.</p>}</CardContent></Card><Card className="shadow-sm"><CardHeader className="border-b bg-muted/20"><CardTitle className="text-sm">Quick actions</CardTitle></CardHeader><CardContent className="grid gap-2 p-4"><Button variant="outline" className="justify-between" onClick={() => navigate('/jobs')}>Open jobs <span>→</span></Button><Button variant="outline" className="justify-between" onClick={() => navigate('/jobs/create')}>Create job <span>→</span></Button><Button variant="outline" className="justify-between" onClick={() => navigate('/customers')}>Manage customers <span>→</span></Button></CardContent></Card></div>
    <p className="border-t pt-4 text-xs text-muted-foreground">{customers.length} customers · {assigned.length} assigned jobs · Operational data only</p>
  </main>
}

function AdminStat({ label, value, icon: Icon, tone }: { label: string; value: number; icon: typeof ClipboardList; tone: 'green' | 'orange' | 'red' }) {
  const styles = { green: 'bg-[#e4f2ec] text-[#247b63]', orange: 'bg-[#fce9df] text-[#b74a20]', red: 'bg-[#feecec] text-[#dc2626]' }
  return <Card className="shadow-sm"><CardContent className="flex items-center justify-between gap-3 p-4"><div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-bold tabular-nums">{value}</p></div><div className={`flex size-10 items-center justify-center rounded-lg ${styles[tone]}`}><Icon className="size-5" /></div></CardContent></Card>
}

function OperatorStat({ label, value, icon: Icon, tone = 'green' }: { label: string; value: number; icon: typeof Printer; tone?: 'green' | 'orange' | 'red' }) {
  const styles = { green: 'bg-[#e4f2ec] text-[#247b63]', orange: 'bg-[#fce9df] text-[#b74a20]', red: 'bg-[#feecec] text-[#dc2626]' }
  return <Card className="shadow-sm"><CardContent className="flex items-center justify-between gap-3 p-4"><div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-bold tabular-nums">{value}</p></div><div className={`flex size-10 items-center justify-center rounded-lg ${styles[tone]}`}><Icon className="size-5" /></div></CardContent></Card>
}
