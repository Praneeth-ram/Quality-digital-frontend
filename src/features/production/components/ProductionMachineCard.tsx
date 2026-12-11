import { ArrowUpRight, CircleCheck, ListOrdered, UserRound } from 'lucide-react'

import { Button } from '@/components/ui/button'
import MachineIllustration from '@/components/shared/MachineIllustration'
import type { MachineOverview } from '@/services/mock/productionservice'
import { catalogueService } from '@/services/mock/catalogueservice'
import { formatDate } from '@/lib/formatters'
import { isPastBusinessDate } from '@/lib/businessDates'
import MachineStatusBadge from './MachineStatusBadge'
import MachineAvailabilityDialog from './MachineAvailabilityDialog'

interface Props { overview: MachineOverview; now: Date; canManage: boolean; onViewJob: (jobId: string) => void; onViewMachine: (overview: MachineOverview) => void }

export default function ProductionMachineCard({ overview, now, canManage, onViewJob, onViewMachine }: Props) {
  const { machine, status, currentJob, queuedJobs, completedJobs } = overview
  const overdue = currentJob ? isPastBusinessDate(currentJob.dueDate, now) : false
  const operator = machine.assignedOperatorId ? catalogueService.getUserById(machine.assignedOperatorId) : null

  return <article className="flex min-w-0 flex-col rounded-xl border bg-card transition-colors hover:border-primary/40">
    <header className="flex items-start justify-between gap-2 border-b p-4"><div className="min-w-0"><h2 className="truncate text-sm font-semibold">{machine.name}</h2><p className="mt-0.5 font-mono text-[10px] text-muted-foreground">{machine.machineNumber}</p></div><div className="flex items-center gap-1"><MachineStatusBadge status={status} />{canManage && <MachineAvailabilityDialog machine={machine} />}</div></header>
    <div className="flex h-32 items-center justify-center border-b bg-[#f7f7f2] p-2"><div className="h-full w-44"><MachineIllustration type={machine.type} status={status} /></div></div>
    <div className="flex flex-1 flex-col space-y-3 p-4"><div className="min-h-14 rounded-md border-l-2 border-primary bg-accent/20 px-3 py-2.5">{currentJob ? <><button type="button" onClick={() => onViewJob(currentJob.id)} className="block max-w-full truncate text-left text-xs font-semibold hover:underline">{currentJob.jobNumber} · {currentJob.title}</button><p className={overdue ? 'mt-1 text-[10px] text-[#b91c1c]' : 'mt-1 text-[10px] text-muted-foreground'}>{overdue ? 'Overdue · ' : 'Due '}{formatDate(currentJob.dueDate)}</p></> : <p className="py-1 text-xs text-muted-foreground">No active job</p>}</div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground"><UserRound className="size-3.5" /> Operator: <span className="font-medium text-foreground">{operator?.name ?? '—'}</span></div>
      <div className="grid grid-cols-2 divide-x rounded-md border py-2.5"><div className="flex items-center gap-2 px-2.5"><ListOrdered className="size-3.5 text-muted-foreground" /><span className="text-xs"><b>{queuedJobs.length}</b> queued</span></div><div className="flex items-center gap-2 px-2.5"><CircleCheck className="size-3.5 text-[#267d68]" /><span className="text-xs"><b>{completedJobs}</b> completed</span></div></div>
      <div className="mt-auto flex gap-2"><Button variant="outline" size="sm" className="h-8 flex-1 px-2" onClick={() => onViewMachine(overview)}>View queue</Button><Button variant="outline" size="sm" className="h-8 flex-1 border-[#cfe2d8] bg-[#e4f2ec] px-2 text-[#267d68] hover:bg-[#d7ecdf]" onClick={() => onViewMachine(overview)}>View machine <ArrowUpRight className="size-3.5" /></Button></div></div>
  </article>
}
