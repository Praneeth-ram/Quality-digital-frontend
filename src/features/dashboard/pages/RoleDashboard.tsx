import { Navigate, useNavigate } from 'react-router-dom'
import { ClipboardList, Printer, Truck, Users } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

import { useAuthStore } from '@/stores/authStore'
import { useJobStore } from '@/stores/jobStore'
import { useCustomerStore } from '@/stores/customerStore'
import { useMachineStore } from '@/stores/machineStore'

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
    const active = assigned.filter((job) => !['completed', 'delivered'].includes(job.status))
    const completed = assigned.filter((job) => job.status === 'completed' || job.status === 'delivered')
    return (
      <main className="space-y-6">
        <header><p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Operator workspace</p><h1 className="mt-1 font-heading text-2xl font-bold">Assigned Jobs</h1></header>
        <div className="grid gap-3 sm:grid-cols-3"><Card><CardContent className="pt-4"><p className="text-xs text-muted-foreground">Assigned</p><p className="mt-2 text-2xl font-bold">{assigned.length}</p></CardContent></Card><Card><CardContent className="pt-4"><p className="text-xs text-muted-foreground">Active</p><p className="mt-2 text-2xl font-bold">{active.length}</p></CardContent></Card><Card><CardContent className="pt-4"><p className="text-xs text-muted-foreground">Completed</p><p className="mt-2 text-2xl font-bold">{completed.length}</p></CardContent></Card></div>
        <Card><CardContent className="flex flex-wrap items-center justify-between gap-4 pt-5"><div className="flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground"><Printer className="size-5" /></div><div><p className="font-semibold">Production floor</p><p className="text-xs text-muted-foreground">View only jobs assigned to you and update permitted transitions.</p></div></div><Button onClick={() => navigate('/production')}>Open production</Button></CardContent></Card>
        <Card><CardContent className="pt-5"><p className="font-semibold">Recent assigned jobs</p><div className="mt-3 space-y-2">{assigned.slice(0, 8).map((job) => <button key={job.id} className="flex w-full items-center justify-between rounded-lg border p-3 text-left hover:bg-muted" onClick={() => navigate('/production')}><span><span className="block font-medium">{job.jobNumber}</span><span className="text-xs text-muted-foreground">{job.title}</span></span><span className="text-xs uppercase">{job.status}</span></button>)}{assigned.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No jobs are assigned to you.</p>}</div></CardContent></Card>
      </main>
    )
  }

  const activeJobs = jobs.filter((job) => !['completed', 'delivered'].includes(job.status)).length
  return (
    <main className="space-y-6">
      <header><p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Administrative workspace</p><h1 className="mt-1 font-heading text-2xl font-bold">Operations Overview</h1></header>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[['Active jobs', activeJobs, ClipboardList], ['Customers', customers.length, Users], ['Machines', machines.filter((machine) => machine.isActive).length, Printer], ['Deliveries', jobs.filter((job) => job.status === 'completed').length, Truck]] .map(([label, value, Icon]) => { const IconComponent = Icon as typeof ClipboardList; return <Card key={String(label)}><CardContent className="flex items-center justify-between pt-4"><div><p className="text-xs text-muted-foreground">{String(label)}</p><p className="mt-2 text-2xl font-bold">{String(value)}</p></div><IconComponent className="size-5 text-muted-foreground" /></CardContent></Card> })}
      </div>
      <div className="grid gap-3 md:grid-cols-3"><Card><CardContent className="flex flex-wrap items-center justify-between gap-3 pt-5"><div><p className="font-semibold">Jobs</p><p className="text-xs text-muted-foreground">Create and manage work</p></div><Button variant="outline" onClick={() => navigate('/jobs')}>Open</Button></CardContent></Card><Card><CardContent className="flex flex-wrap items-center justify-between gap-3 pt-5"><div><p className="font-semibold">Customers</p><p className="text-xs text-muted-foreground">Manage accounts</p></div><Button variant="outline" onClick={() => navigate('/customers')}>Open</Button></CardContent></Card><Card><CardContent className="flex flex-wrap items-center justify-between gap-3 pt-5"><div><p className="font-semibold">Deliveries</p><p className="text-xs text-muted-foreground">Track fulfillment</p></div><Button variant="outline" onClick={() => navigate('/deliveries')}>Open</Button></CardContent></Card></div>
    </main>
  )
}
