import {
  ClipboardCheck,
  UserRound,
  Package,
  CalendarDays,
  Printer,
  Layers3,
  Flag,
  CheckCircle2,
  LoaderCircle,
  ArrowRight,
} from 'lucide-react'

import { Button } from '@/components/ui/button'

import type { Customer } from '@/types/customertypes'
import type { Product, FinishingOption } from '@/types/producttypes'
import type { Machine } from '@/types/machinetypes'
import type { User } from '@/types/authtypes'

import type {
  CreateJobFormValues,
} from '../schemas/createJobschema'

import {
  calculatePrintArea,
  formatPrintArea,
} from '../utils/jobDimensions'

import { formatDate } from '@/lib/formatters'

interface CreateJobSummaryProps {
  values: CreateJobFormValues
  customer?: Customer
  product?: Product
  machine?: Machine
  operator?: User
  finishingOptions: FinishingOption[]
  isSubmitting: boolean
}

export default function CreateJobSummary({
  values,
  customer,
  product,
  machine,
  operator,
  finishingOptions,
  isSubmitting,
}: CreateJobSummaryProps) {
  const area = calculatePrintArea(
    {
      width: values.width,
      height: values.height,
      unit: values.unit,
    },
    values.quantity,
  )

  const dateLabel =
    values.dueDate &&
    Number.isFinite(new Date(values.dueDate).getTime())
      ? formatDate(values.dueDate)
      : 'Not selected'

  const requirements = [
    {
      label: 'Customer selected',
      complete: Boolean(customer),
    },
    {
      label: 'Product selected',
      complete: Boolean(product),
    },
    {
      label: 'Job title provided',
      complete: values.title.trim().length >= 3,
    },
    {
      label: 'Valid quantity',
      complete:
        Number.isInteger(values.quantity) &&
        values.quantity > 0,
    },
    {
      label: 'Print dimensions',
      complete:
        !values.requiresDimensions ||
        (values.width > 0 && values.height > 0),
    },
    {
      label: 'Delivery date selected',
      complete: dateLabel !== 'Not selected',
    },
  ]

  const completedRequirements = requirements.filter(
    (requirement) => requirement.complete,
  ).length

  const progress = Math.round(
    (completedRequirements / requirements.length) * 100,
  )

  const details = [
    {
      label: 'Customer',
      value: customer?.name ?? 'Not selected',
      icon: UserRound,
    },
    {
      label: 'Product',
      value: product?.name ?? 'Not selected',
      icon: Package,
    },
    {
      label: 'Delivery date',
      value: dateLabel,
      icon: CalendarDays,
    },
    {
      label: 'Machine',
      value: machine?.name ?? 'Assign later',
      icon: Printer,
    },
    {
      label: 'Operator',
      value: operator?.name ?? 'Not assigned',
      icon: UserRound,
    },
    {
      label: 'Finishing',
      value:
        finishingOptions.length > 0
          ? `${finishingOptions.length} operations`
          : 'Not required',
      icon: Layers3,
    },
  ]

  return (
    <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
      <div className="bg-[#18211f] p-5 text-white">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="size-5 text-[#f59a76]" />

          <h2 className="font-semibold">
            Job summary
          </h2>
        </div>

        <p className="mt-2 text-xs text-[#b6c1ba]">
          Review the production requirements before creating the job.
        </p>

        <div className="mt-5 flex items-center justify-between">
          <span className="text-xs text-[#b6c1ba]">
            Form progress
          </span>

          <span className="text-xs font-semibold tabular-nums">
            {progress}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Required fields completed"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="space-y-5 p-5">
        <div>
          <p className="text-xs text-muted-foreground">
            Job title
          </p>

          <h3 className="mt-1 text-base font-semibold break-words">
            {values.title.trim() || 'Untitled job'}
          </h3>

          <span
            className={`mt-2 inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ${
              values.priority === 'urgent'
                ? 'bg-[#feecec] text-[#b91c1c]'
                : 'bg-muted text-muted-foreground'
            }`}
          >
            <Flag className="size-3" />

            {values.priority === 'urgent'
              ? 'Urgent priority'
              : 'Normal priority'}
          </span>
        </div>

        <div className="space-y-3 border-t pt-4">
          {details.map((detail) => (
            <div
              key={detail.label}
              className="flex items-start gap-3"
            >
              <detail.icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-muted-foreground">
                  {detail.label}
                </p>

                <p className="mt-1 text-xs font-medium break-words">
                  {detail.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-lg bg-muted/50 p-3">
          <div>
            <p className="text-[11px] text-muted-foreground">
              Quantity
            </p>

            <p className="mt-1 text-xl font-bold tabular-nums">
              {Number.isFinite(values.quantity)
                ? values.quantity
                : 0}
            </p>
          </div>

          <div>
            <p className="text-[11px] text-muted-foreground">
              Total area
            </p>

            <p className="mt-1 text-xl font-bold tabular-nums">
              {formatPrintArea(area)}

              <span className="ml-1 text-xs font-normal">
                sq ft
              </span>
            </p>
          </div>
        </div>

        <div className="space-y-2 border-t pt-4">
          {requirements.map((requirement) => (
            <div
              key={requirement.label}
              className="flex items-center gap-2"
            >
              {requirement.complete ? (
                <CheckCircle2 className="size-4 shrink-0 text-[#267d68]" />
              ) : (
                <span className="size-4 shrink-0 rounded-full border border-muted-foreground/40" />
              )}

              <p className="text-xs text-muted-foreground">
                {requirement.label}
              </p>
            </div>
          ))}
        </div>

        <Button
          type="submit"
          form="create-job-form"
          disabled={isSubmitting}
          className="h-11 w-full"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Creating job...
            </>
          ) : (
            <>
              Create production job
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>

        <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
          A unique job number and activity record will be generated.
        </p>
      </div>
    </section>
  )
}