import { useState, type ReactNode } from 'react'

import {
  UserRound,
  Printer,
  CalendarDays,
  Ruler,
  Layers3,
  Flag,
  FileText,
  Check,
  Package,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import StatusBadge from '@/components/shared/StatusBadge'

import { JOB_STATUS_LABELS } from '@/config/business'
import type { JobStatus } from '@/types/jobtypes'

const JOB_STATUS_ORDER: readonly JobStatus[] = [
  'entered',
  'assigned',
  'accepted',
  'processing',
  'finishing',
  'completed',
  'delivered',
]
import { catalogueService } from '@/services/mock/catalogueservice'
import { jobService } from '@/services/mock/jobservice'
import { useInventoryStore } from '@/stores/inventoryStore'

import { formatDate } from '@/lib/formatters'

import type { Job } from '@/types/jobtypes'
import type { Machine } from '@/types/machinetypes'
import type { User } from '@/types/authtypes'

import JobActivityTimeline from './JobActivityTimeline'
import JobAssignmentForm from './JobAssignmentForm'
import JobStatusActions from './JobStatusActions'

import JobPassportPricing from '@/features/pricing/components/JobPassportPricing'
import JobMaterialUsageDialog from './JobMaterialUsageDialog'

interface JobDetailsSheetProps {
  job: Job | null
  user: User
  machines: readonly Machine[]
  onClose: () => void
}

type PassportTab = 'overview' | 'production' | 'materials' | 'pricing' | 'activity'

function DetailField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 space-y-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="text-[13px] font-medium break-words text-foreground">{children}</div>
    </div>
  )
}

export default function JobDetailsSheet({
  job,
  user,
  machines,
  onClose,
}: JobDetailsSheetProps) {
  const [activeTab, setActiveTab] = useState<PassportTab>('overview')
  const inventoryItems = useInventoryStore((state) => state.items)
  const inventoryTransactions = useInventoryStore((state) => state.transactions)

  if (!job) return null

  const materialUsage = inventoryTransactions.filter(
    (transaction) => transaction.jobId === job.id,
  )

  const customer = catalogueService.getCustomerById(job.customerId)
  const product = catalogueService.getProductById(job.productId)
  const machine = machines.find((item) => item.id === job.machineId)
  const operator = job.operatorId ? catalogueService.getUserById(job.operatorId) : null
  const creator = catalogueService.getUserById(job.createdBy)

  const canAssign =
    (user.role === 'super_admin' || user.role === 'admin') &&
    (job.status === 'entered' || job.status === 'assigned')

  const canViewPricing = user.isActive && user.role === 'super_admin'

  const area = job.dimensions
    ? jobService.calculateArea(job.dimensions, job.quantity)
    : null

  const isOverdue =
    job.status !== 'completed' &&
    job.status !== 'delivered' &&
    new Date(job.dueDate).getTime() < Date.now()

  const currentStageIndex = JOB_STATUS_ORDER.indexOf(job.status)

  const tabs: { id: PassportTab; label: string; count?: number }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'production', label: 'Production' },
    { id: 'materials', label: 'Materials', count: materialUsage.length },
    ...(canViewPricing ? [{ id: 'pricing' as const, label: 'Pricing' }] : []),
    { id: 'activity', label: 'Activity', count: job.statusHistory.length },
  ]

  const currentTab: PassportTab =
    activeTab === 'pricing' && !canViewPricing ? 'overview' : activeTab

  // Proportional SVG dimensions
  const rawW = job.dimensions?.width ?? 4
  const rawH = job.dimensions?.height ?? 3
  const maxBoxW = 140
  const maxBoxH = 90
  const scale = Math.min(maxBoxW / Math.max(rawW, 0.1), maxBoxH / Math.max(rawH, 0.1))
  const rectW = Math.max(28, Math.round(rawW * scale))
  const rectH = Math.max(20, Math.round(rawH * scale))

  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent
        side="right"
        variant="modal"
        className="flex w-full flex-col gap-0 overflow-hidden bg-background p-0 sm:max-w-[1120px]"
      >
        {/* Fixed Header */}
        <header className="shrink-0 border-b bg-card px-6 pt-5 pb-4 pr-12">
          <p className="font-mono text-xs text-muted-foreground">{job.jobNumber}</p>

          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <SheetTitle className="text-xl font-semibold tracking-tight sm:text-2xl">
              {job.title}
            </SheetTitle>
            <StatusBadge status={job.status} />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <UserRound className="size-3.5 text-muted-foreground" />
              {customer?.name ?? 'Unknown customer'}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 ${
                isOverdue ? 'rounded bg-[#feecec] px-2 py-0.5 font-medium text-[#b91c1c]' : ''
              }`}
            >
              <CalendarDays className="size-3.5" />
              Due {formatDate(job.dueDate)}
              {isOverdue && ' (Overdue)'}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 capitalize ${
                job.priority === 'urgent'
                  ? 'rounded bg-[#feecec] px-2 py-0.5 font-medium text-[#b91c1c]'
                  : ''
              }`}
            >
              <Flag className="size-3.5" />
              {job.priority} priority
            </span>

            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Package className="size-3.5" />
              Qty: {job.quantity}
            </span>
          </div>
        </header>

        {/* Horizontal Production Workflow Stepper */}
        <div className="shrink-0 border-b bg-card/60 px-6 py-3.5">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Production progress
            </span>
            <span className="text-xs font-medium text-foreground tabular-nums">
              {job.status === 'delivered'
                ? '7 of 7 · Delivered'
                : `Stage ${currentStageIndex + 1} of ${JOB_STATUS_ORDER.length} · ${JOB_STATUS_LABELS[job.status]}`}
            </span>
          </div>

          <div className="overflow-x-auto">
            <div className="relative grid min-w-[540px] grid-cols-7">
              {/* Continuous horizontal connecting line */}
              <div
                aria-hidden="true"
                className="absolute top-3.5 right-[7.14%] left-[7.14%] h-0.5 bg-border"
              >
                <div
                  className="h-full bg-[#267d68] transition-all"
                  style={{
                    width: `${
                      job.status === 'delivered'
                        ? 100
                        : Math.max(0, (currentStageIndex / (JOB_STATUS_ORDER.length - 1)) * 100)
                    }%`,
                  }}
                />
              </div>

              {JOB_STATUS_ORDER.map((stage, index) => {
                const isCompleted = index < currentStageIndex || job.status === 'delivered'
                const isCurrent = index === currentStageIndex && job.status !== 'delivered'

                return (
                  <div key={stage} className="relative flex flex-col items-center text-center">
                    <span
                      className={`relative z-10 flex size-7 items-center justify-center rounded-full text-xs font-medium ${
                        isCompleted
                          ? 'bg-[#267d68] text-white'
                          : isCurrent
                            ? 'bg-[#e96532] text-white ring-4 ring-[#e96532]/20'
                            : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {isCompleted ? <Check className="size-3.5" /> : index + 1}
                    </span>

                    <span
                      className={`mt-1.5 text-xs ${
                        isCurrent
                          ? 'font-medium text-foreground'
                          : isCompleted
                            ? 'font-normal text-[#267d68]'
                            : 'font-normal text-muted-foreground'
                      }`}
                    >
                      {JOB_STATUS_LABELS[stage]}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Underline-style Navigation Tabs */}
        <nav className="shrink-0 border-b bg-card px-6">
          <div className="flex gap-6 overflow-x-auto">
            {tabs.map((tab) => {
              const active = currentTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex shrink-0 items-center gap-1.5 border-b-2 py-3 text-sm font-medium transition-colors ${
                    active
                      ? 'border-primary text-foreground'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {tab.label}
                  {tab.count !== undefined && (
                    <span className="rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-normal text-muted-foreground tabular-nums">
                      {tab.count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </nav>

        {/* Scrollable Content Area */}
        <div className="min-h-0 flex-1 overflow-y-auto p-6">
          {currentTab === 'overview' && (
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="space-y-5">
                <section className="rounded-xl border bg-card p-5">
                  <h3 className="mb-4 text-sm font-semibold">Order Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <DetailField label="Customer">{customer?.name ?? 'Unknown customer'}</DetailField>
                    <DetailField label="Product">{product?.name ?? 'Custom print'}</DetailField>
                    <DetailField label="Order date">{formatDate(job.createdAt)}</DetailField>
                    <DetailField label="Created by">{creator?.name ?? 'Unknown user'}</DetailField>
                    <DetailField label="Assigned machine">{machine?.name ?? 'Not assigned'}</DetailField>
                    <DetailField label="Operator">{operator?.name ?? 'Not assigned'}</DetailField>
                  </div>
                  {job.description && (
                    <div className="mt-4 border-t pt-3">
                      <DetailField label="Description">
                        <span className="font-normal text-muted-foreground">{job.description}</span>
                      </DetailField>
                    </div>
                  )}
                </section>

                <section className="rounded-xl border bg-card p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <Layers3 className="size-4 text-primary" />
                    <h3 className="text-sm font-semibold">Finishing &amp; Notes</h3>
                  </div>
                  <div className="space-y-3">
                    <DetailField label="Finishing requirements">
                      {job.finishingOptions?.length ? (
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {job.finishingOptions.map((item) => (
                            <span
                              key={item.id}
                              className="rounded-md bg-muted px-2 py-0.5 text-xs font-normal text-foreground"
                            >
                              {item.name}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="font-normal text-muted-foreground">None specified</span>
                      )}
                    </DetailField>
                    <DetailField label="Production notes">
                      <span className="font-normal text-muted-foreground">
                        {job.notes || 'No production notes.'}
                      </span>
                    </DetailField>
                  </div>
                </section>
              </div>

              <section className="rounded-xl border bg-card p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Ruler className="size-4 text-primary" />
                  <h3 className="text-sm font-semibold">Print Specifications</h3>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <DetailField label="Dimensions">
                    {job.dimensions
                      ? `${job.dimensions.width} × ${job.dimensions.height} ${job.dimensions.unit}`
                      : 'Not specified'}
                  </DetailField>
                  <DetailField label="Quantity">
                    <span className="tabular-nums">{job.quantity}</span>
                  </DetailField>
                  <DetailField label="Total print area">
                    <span className="tabular-nums">
                      {area !== null ? `${area.toFixed(2)} sq.ft` : '—'}
                    </span>
                  </DetailField>
                </div>

                {job.dimensions && (
                  <div className="mt-5 flex flex-col items-center justify-center rounded-lg border bg-muted/20 p-5">
                    <svg
                      width={rectW + 24}
                      height={rectH + 24}
                      viewBox={`0 0 ${rectW + 24} ${rectH + 24}`}
                      className="overflow-visible"
                    >
                      <rect
                        x={12}
                        y={12}
                        width={rectW}
                        height={rectH}
                        rx={4}
                        fill="#fce9df"
                        stroke="#e96532"
                        strokeWidth={1.5}
                      />
                    </svg>
                    <p className="mt-2 text-xs text-muted-foreground tabular-nums">
                      {job.dimensions.width} × {job.dimensions.height} {job.dimensions.unit} · Qty {job.quantity}
                    </p>
                  </div>
                )}
              </section>
            </div>
          )}

          {currentTab === 'production' && (
            <div className="space-y-5">
              <section className="rounded-xl border bg-card p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Printer className="size-4 text-primary" />
                  <h3 className="text-sm font-semibold">Current Assignment</h3>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <DetailField label="Machine">{machine?.name ?? 'Not assigned'}</DetailField>
                  <DetailField label="Operator">{operator?.name ?? 'Not assigned'}</DetailField>
                  <DetailField label="Current status">
                    <StatusBadge status={job.status} />
                  </DetailField>
                </div>
              </section>

              {canAssign && (
                <JobAssignmentForm
                  key={`${job.id}-${job.updatedAt}`}
                  job={job}
                />
              )}
            </div>
          )}

          {currentTab === 'materials' && (
            <section className="overflow-hidden rounded-xl border bg-card">
              <div className="flex items-center justify-between gap-3 border-b bg-muted/20 px-5 py-3.5">
                <div>
                  <h3 className="text-sm font-semibold">Material Usage</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Inventory movements linked to this job.
                  </p>
                </div>
                <JobMaterialUsageDialog job={job} />
              </div>

              {materialUsage.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead className="font-medium">Material</TableHead>
                      <TableHead className="font-medium">Movement Type</TableHead>
                      <TableHead className="font-medium">Reference</TableHead>
                      <TableHead className="text-right font-medium">Quantity</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {materialUsage.map((transaction) => {
                      const item = inventoryItems.find(
                        (entry) => entry.id === transaction.inventoryItemId,
                      )
                      return (
                        <TableRow key={transaction.id}>
                          <TableCell className="font-medium">
                            {item?.name ?? transaction.inventoryItemId}
                          </TableCell>
                          <TableCell className="capitalize text-muted-foreground">
                            {transaction.type.replace('_', ' ')}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {transaction.reference || '—'}
                          </TableCell>
                          <TableCell className="text-right font-medium tabular-nums">
                            {transaction.quantity} {item?.unit ?? ''}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              ) : (
                <div className="flex flex-col items-center justify-center p-8 text-center">
                  <FileText className="size-8 text-muted-foreground/40" />
                  <p className="mt-2 text-sm font-medium">No inventory movements</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    No material usage has been linked to this job yet.
                  </p>
                </div>
              )}
            </section>
          )}

          {currentTab === 'pricing' && canViewPricing && (
            <JobPassportPricing key={job.id} job={job} />
          )}

          {currentTab === 'activity' && (
            <JobActivityTimeline history={job.statusHistory} />
          )}
        </div>

        {/* Sticky Action Footer */}
        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t bg-card px-6 py-3">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <JobStatusActions
            key={`${job.id}-${job.status}`}
            job={job}
            user={user}
          />
        </footer>
      </SheetContent>
    </Sheet>
  )
}
