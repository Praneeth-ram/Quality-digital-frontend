import type { ReactNode } from 'react'

import {
  ClipboardList,
  UserRound,
  Printer,
  CalendarDays,
  Ruler,
  Layers3,
  Flag,
  FileText,
} from 'lucide-react'

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'

import StatusBadge from '@/components/shared/StatusBadge'

import { catalogueService } from '@/services/mock/catalogueservice'
import { jobService } from '@/services/mock/jobservice'
import { useInventoryStore } from '@/stores/inventoryStore'

import { formatDate } from '@/lib/formatters'

import type { Job } from '@/types/jobtypes'
import type { Machine } from '@/types/machinetypes'
import type { User } from '@/types/authtypes'

import JobWorkflow from './JobWorkflow'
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

interface DetailFieldProps {
  label: string
  children: ReactNode
}

function DetailField({
  label,
  children,
}: DetailFieldProps) {
  return (
    <div className="min-w-0 space-y-1">
      <p className="text-[11px] font-medium text-muted-foreground">
        {label}
      </p>

      <div className="text-sm font-medium break-words">
        {children}
      </div>
    </div>
  )
}

export default function JobDetailsSheet({
  job,
  user,
  machines,
  onClose,
}: JobDetailsSheetProps) {
  const inventoryItems = useInventoryStore((state) => state.items)
  const inventoryTransactions = useInventoryStore((state) => state.transactions)

  if (!job) return null

  const materialUsage = inventoryTransactions.filter(
    (transaction) => transaction.jobId === job.id,
  )

  const customer = catalogueService.getCustomerById(
    job.customerId,
  )

  const product = catalogueService.getProductById(
    job.productId,
  )

  const machine = machines.find(
    (item) => item.id === job.machineId,
  )

  const operator = job.operatorId
    ? catalogueService.getUserById(job.operatorId)
    : null

  const creator = catalogueService.getUserById(
    job.createdBy,
  )

  const canAssign =
    (user.role === 'super_admin' ||
      user.role === 'admin') &&
    (job.status === 'entered' ||
      job.status === 'assigned')

  const canViewPricing =
    user.isActive &&
    user.role === 'super_admin'

  const area = job.dimensions
    ? jobService.calculateArea(
        job.dimensions,
        job.quantity,
      )
    : null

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
        className="flex flex-col gap-0 overflow-hidden bg-background p-0"
      >
        <SheetHeader className="shrink-0 border-b bg-card px-6 py-5 pr-12">
          <div className="flex items-center gap-2">
            <ClipboardList className="size-4 text-primary" />

            <span className="font-mono text-xs font-semibold text-muted-foreground">
              {job.jobNumber}
            </span>
          </div>

          <SheetTitle className="text-xl font-bold tracking-tight">
            Job passport
          </SheetTitle>

          <SheetDescription>
            Complete order information and production history.
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {/* Job overview */}

          <section className="rounded-xl border bg-card p-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={job.status} />

              {job.priority === 'urgent' && (
                <span className="inline-flex items-center gap-1 rounded-md bg-[#feecec] px-2 py-1 text-xs font-medium text-[#b91c1c]">
                  <Flag className="size-3" />
                  Urgent
                </span>
              )}
            </div>

            <h2 className="mt-2 text-xl font-bold tracking-tight">
              {job.title}
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {job.description || 'No description provided.'}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t pt-3">
              <DetailField label="Job number">
                {job.jobNumber}
              </DetailField>

              <DetailField label="Created by">
                {creator?.name ?? 'Unknown user'}
              </DetailField>

              <DetailField label="Order date">
                {formatDate(job.createdAt)}
              </DetailField>

              <DetailField label="Delivery deadline">
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="size-3.5 text-muted-foreground" />

                  {formatDate(job.dueDate)}
                </span>
              </DetailField>
            </div>
          </section>

          {/* Customer and production assignment */}

          <div className="grid gap-4 sm:grid-cols-2">
            <section className="rounded-xl border bg-card p-4">
              <div className="mb-3 flex items-center gap-2">
                <UserRound className="size-4 text-primary" />

                <h3 className="text-sm font-semibold">
                  Customer details
                </h3>
              </div>

              <DetailField label="Customer name">
                {customer?.name ?? 'Unknown customer'}
              </DetailField>
            </section>

            <section className="rounded-xl border bg-card p-4">
              <div className="mb-3 flex items-center gap-2">
                <Printer className="size-4 text-primary" />

                <h3 className="text-sm font-semibold">
                  Production assignment
                </h3>
              </div>

              <div className="space-y-3">
                <DetailField label="Machine">
                  {machine?.name ?? 'Not assigned'}
                </DetailField>

                <DetailField label="Operator">
                  {operator?.name ?? 'Not assigned'}
                </DetailField>
              </div>
            </section>
          </div>

          {/* Print specifications */}

          <section className="rounded-xl border bg-card p-4">
            <div className="mb-3 flex items-center gap-2">
              <Ruler className="size-4 text-primary" />

              <h3 className="text-sm font-semibold">
                Print specifications
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <DetailField label="Product">
                {product?.name ?? 'Unknown product'}
              </DetailField>

              <DetailField label="Quantity">
                {job.quantity}
              </DetailField>

              <DetailField label="Dimensions">
                {job.dimensions
                  ? `${job.dimensions.width} × ${job.dimensions.height} ${job.dimensions.unit}`
                  : 'Not specified'}
              </DetailField>

              <DetailField label="Total print area">
                {area !== null
                  ? `${area.toLocaleString('en-IN')} sq ft`
                  : 'Not applicable'}
              </DetailField>
            </div>

            {/* Print dimension preview */}

            {job.dimensions && (
              <div className="mt-4 rounded-lg border bg-muted/30 p-3">
                <div className="flex h-36 items-center justify-center">
                  <svg
                    viewBox="0 0 280 180"
                    className="h-full w-full"
                    role="img"
                    aria-label="Print dimension preview"
                  >
                    <rect
                      x="55"
                      y="35"
                      width="170"
                      height="110"
                      rx="3"
                      fill="#fce9df"
                      stroke="#e96532"
                      strokeWidth="1.5"
                      strokeDasharray="5 3"
                    />

                    <path
                      d="M55 22H225M55 16V28M225 16V28"
                      stroke="#78837f"
                      strokeWidth="1.5"
                    />

                    <path
                      d="M238 35V145M232 35H244M232 145H244"
                      stroke="#78837f"
                      strokeWidth="1.5"
                    />

                    <text
                      x="140"
                      y="13"
                      textAnchor="middle"
                      fontSize="11"
                      fill="#59645f"
                    >
                      {job.dimensions.width}{' '}
                      {job.dimensions.unit}
                    </text>

                    <text
                      x="252"
                      y="90"
                      textAnchor="middle"
                      fontSize="11"
                      fill="#59645f"
                      transform="rotate(90 252 90)"
                    >
                      {job.dimensions.height}{' '}
                      {job.dimensions.unit}
                    </text>

                    <text
                      x="140"
                      y="86"
                      textAnchor="middle"
                      fontSize="13"
                      fontWeight="600"
                      fill="#b74a20"
                    >
                      Print area
                    </text>

                    <text
                      x="140"
                      y="104"
                      textAnchor="middle"
                      fontSize="11"
                      fill="#59645f"
                    >
                      Quantity: {job.quantity}
                    </text>
                  </svg>
                </div>

                <p className="text-center text-[11px] text-muted-foreground">
                  Schematic preview · Not to scale
                </p>
              </div>
            )}

            {/* Finishing requirements */}

            <div className="mt-4 border-t pt-3">
              <div className="mb-2 flex items-center gap-2">
                <Layers3 className="size-4 text-muted-foreground" />

                <h4 className="text-xs font-semibold">
                  Finishing requirements
                </h4>
              </div>

              {job.finishingOptions.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {job.finishingOptions.map((option) => (
                    <span
                      key={option.id}
                      className="rounded-md border bg-muted/50 px-2.5 py-1.5 text-xs font-medium"
                    >
                      {option.name}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No additional finishing required.
                </p>
              )}
            </div>
          </section>

          {/* Production notes */}

          {job.notes && (
            <section className="rounded-xl border bg-card p-4">
              <div className="mb-3 flex items-center gap-2">
                <FileText className="size-4 text-primary" />

                <h3 className="text-sm font-semibold">
                  Production notes
                </h3>
              </div>

              <p className="text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground">
                {job.notes}
              </p>
            </section>
          )}

          <section className="overflow-hidden rounded-xl border bg-card">
            <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold">Material usage</h3>
                <p className="mt-0.5 text-[11px] text-muted-foreground">Inventory movements linked to this job.</p>
              </div>
              <JobMaterialUsageDialog job={job} />
              <span className="rounded-md bg-muted px-2 py-1 text-[11px] font-medium">{materialUsage.length} movements</span>
            </div>
            {materialUsage.length > 0 ? <div className="divide-y">{materialUsage.map((transaction) => { const item = inventoryItems.find((entry) => entry.id === transaction.inventoryItemId); return <div key={transaction.id} className="flex items-center justify-between gap-3 px-4 py-3"><div><p className="text-xs font-medium">{item?.name ?? transaction.inventoryItemId}</p><p className="mt-0.5 text-[11px] capitalize text-muted-foreground">{transaction.type.replace('_', ' ')}{transaction.reference ? ` · ${transaction.reference}` : ''}</p></div><span className="text-sm font-semibold tabular-nums">{transaction.quantity} {item?.unit ?? ''}</span></div> })}</div> : <p className="p-4 text-xs text-muted-foreground">No inventory usage has been linked to this job.</p>}
          </section>

          {/* Super Admin pricing — BRD Section 5.8 */}
          {/* Frontend visibility restriction only.
              Backend financial authorization is pending. */}

          {canViewPricing && (
            <JobPassportPricing
              key={job.id}
              job={job}
            />
          )}

          {/* Machine and operator assignment */}

          {canAssign && (
            <JobAssignmentForm
              key={`${job.id}-${job.updatedAt}`}
              job={job}
            />
          )}

          {/* Job status management */}

          <JobStatusActions
            key={`${job.id}-${job.status}`}
            job={job}
            user={user}
          />

          {/* Production workflow and activity history */}

          <div className="grid items-start gap-4 sm:grid-cols-2">
            <JobWorkflow job={job} />

            <JobActivityTimeline
              history={job.statusHistory}
            />
          </div>
        </div>

        <footer className="shrink-0 border-t bg-card px-6 py-3">
          <p className="text-xs text-muted-foreground">
            Quality Digital Signs · Job Passport
          </p>
        </footer>
      </SheetContent>
    </Sheet>
  )
}
