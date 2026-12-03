import { useState } from 'react'

import {
  ArrowLeft,
  ClipboardPlus,
  UserRound,
  Package,
  Ruler,
  Layers3,
  Printer,
  CalendarDays,
  FileText,
  Flag,
  RotateCcw,
  AlertTriangle,
  Info,
} from 'lucide-react'

import {
  Link,
  Navigate,
  useNavigate,
} from 'react-router-dom'

import { Controller } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { cn } from '@/lib/utils'

import { getBusinessDateKey } from '@/lib/businessDates'

import { useCreateJob } from '../hooks/useCreateJob'

import JobFormSection from '../components/JobFormSection'
import JobFormField from '../components/JobFormField'
import CustomerSelection from '../components/CustomerSelection'
import ProductSelection from '../components/ProductSelection'
import FinishingSelection from '../components/FinishingSelection'
import PrintDimensionPreview from '../components/PrintDimensionPreview'
import CreateJobSummary from '../components/CreateJobSummary'

export default function CreateJobPage() {
  const navigate = useNavigate()

  const [confirmation, setConfirmation] =
    useState<'reset' | 'leave' | null>(null)

  const {
    user,
    form,
    values,

    customers,
    products,
    operators,
    availableMachines,
    finishingOptions,

    selectedCustomer,
    selectedProduct,
    selectedMachine,
    selectedOperator,
    selectedFinishingOptions,

    machineWidthWarning,
    submitError,

    selectProduct,
    selectMachine,
    resetForm,
    onSubmit,
  } = useCreateJob()

  const {
    register,
    control,
    setValue,
    formState: {
      errors,
      isDirty,
      isSubmitting,
    },
  } = form

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (
    !user.isActive ||
    !['super_admin', 'admin'].includes(user.role)
  ) {
    return <Navigate to="/unauthorized" replace />
  }

  function handleLeave() {
    if (isDirty) {
      setConfirmation('leave')
    } else {
      navigate('/jobs')
    }
  }

  return (
    <main className="min-w-0 space-y-6 pb-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <button
            type="button"
            onClick={handleLeave}
            className="mb-4 inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back to all jobs
          </button>

          <div className="flex items-center gap-2">
            <ClipboardPlus className="size-4 text-primary" />

            <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              New production order
            </span>
          </div>

          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Create job
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Register a printing requirement and prepare it for production.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start">
          <span className="hidden rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground sm:inline-flex">
            Production order · Draft
          </span>
          <Button
          variant="outline"
          disabled={!isDirty || isSubmitting}
          onClick={() => setConfirmation('reset')}
          >
            <RotateCcw className="size-4" />
            Reset form
          </Button>
        </div>
      </header>

      <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/[0.04] p-4">
        <Info className="mt-0.5 size-5 shrink-0 text-[#2563eb]" />

        <div>
          <p className="text-sm font-medium">
            Production-first job entry
          </p>

          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Capture customer requirements, print specifications,
            finishing instructions and delivery deadlines.
            Pricing and billing are managed separately.
          </p>
        </div>
      </div>

      <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <form
          id="create-job-form"
          onSubmit={onSubmit}
          noValidate
          className="min-w-0 space-y-5"
        >
          <div className="flex items-center justify-between rounded-xl border border-dashed bg-card px-4 py-3">
            <div>
              <p className="text-sm font-semibold">Job details</p>
              <p className="mt-0.5 text-xs text-muted-foreground">Complete the sections below to create a production order.</p>
            </div>
            <span className="text-xs font-medium text-muted-foreground">* Required</span>
          </div>
          <JobFormSection
            step={1}
            title="Customer information"
            description="Choose the customer placing this production order."
            icon={UserRound}
          >
            <Controller
              control={control}
              name="customerId"
              render={({ field }) => (
                <CustomerSelection
                  customers={customers}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.customerId?.message}
                />
              )}
            />
          </JobFormSection>

          <JobFormSection
            step={2}
            title="Product and job information"
            description="Select the print product and describe the customer's requirement."
            icon={Package}
          >
            <ProductSelection
              products={products}
              value={values.productId}
              onChange={selectProduct}
              error={errors.productId?.message}
            />

            <JobFormField
              label="Job title"
              htmlFor="job-title"
              required
              error={errors.title?.message}
            >
              <Input
                id="job-title"
                className="h-10 bg-background px-3"
                placeholder="e.g. Festival promotional banner"
                maxLength={150}
                aria-invalid={Boolean(errors.title)}
                {...register('title')}
              />
            </JobFormField>

            <JobFormField
              label="Job description"
              htmlFor="job-description"
              error={errors.description?.message}
            >
              <Textarea
                id="job-description"
                className="bg-background px-3"
                placeholder="Describe the design, printing requirements and customer expectations..."
                rows={4}
                maxLength={1000}
                {...register('description')}
              />

              <p className="text-right text-[11px] text-muted-foreground">
                {values.description.length}/1000
              </p>
            </JobFormField>
          </JobFormSection>

          <JobFormSection
            step={3}
            title="Print specifications"
            description="Define the quantity and physical dimensions of the print."
            icon={Ruler}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <JobFormField
                label="Quantity"
                htmlFor="job-quantity"
                required
                error={errors.quantity?.message}
              >
                <Input
                  id="job-quantity"
                  className="h-10 bg-background px-3"
                  type="number"
                  min={1}
                  max={100000}
                  step={1}
                  {...register('quantity', {
                    valueAsNumber: true,
                  })}
                />
              </JobFormField>

              <JobFormField label="Dimension unit">
                <Controller
                  control={control}
                  name="unit"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger
                        aria-label="Dimension unit"
                        className="h-10 w-full bg-background px-3"
                      >
                        <SelectValue />
                      </SelectTrigger>

                      <SelectContent>
                        <SelectItem value="ft">
                          Feet (ft)
                        </SelectItem>

                        <SelectItem value="in">
                          Inches (in)
                        </SelectItem>

                        <SelectItem value="mm">
                          Millimetres (mm)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </JobFormField>

              <JobFormField
                label={`Width (${values.unit})`}
                htmlFor="job-width"
                required={values.requiresDimensions}
                error={errors.width?.message}
              >
                <Input
                  id="job-width"
                  className="h-10 bg-background px-3"
                  type="number"
                  min={0}
                  step="any"
                  placeholder="0"
                  {...register('width', {
                    setValueAs: (value) =>
                      value === '' ? 0 : Number(value),
                  })}
                />
              </JobFormField>

              <JobFormField
                label={`Height (${values.unit})`}
                htmlFor="job-height"
                required={values.requiresDimensions}
                error={errors.height?.message}
              >
                <Input
                  id="job-height"
                  className="h-10 bg-background px-3"
                  type="number"
                  min={0}
                  step="any"
                  placeholder="0"
                  {...register('height', {
                    setValueAs: (value) =>
                      value === '' ? 0 : Number(value),
                  })}
                />
              </JobFormField>
            </div>

            {selectedProduct?.measurementUnit === 'piece' && (
              <p className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                This product is quantity-based. Dimensions are optional.
              </p>
            )}

            <PrintDimensionPreview
              width={values.width}
              height={values.height}
              unit={values.unit}
              quantity={values.quantity}
            />
          </JobFormSection>

          <JobFormSection
            step={4}
            title="Finishing requirements"
            description="Specify additional operations required after printing."
            icon={Layers3}
          >
            <Controller
              control={control}
              name="finishingOptionIds"
              render={({ field }) => (
                <FinishingSelection
                  options={finishingOptions}
                  selectedIds={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </JobFormSection>

          <JobFormSection
            step={5}
            title="Production assignment"
            description="Assign a machine and operator now, or allocate them later."
            icon={Printer}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <JobFormField
                label="Machine"
                error={errors.machineId?.message}
              >
                <Select
                  value={values.machineId || 'none'}
                  onValueChange={(value) =>
                    selectMachine(
                      value === 'none' ? '' : value,
                    )
                  }
                >
                  <SelectTrigger
                    aria-label="Select machine"
                    className="h-10 w-full bg-background px-3"
                  >
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="none">
                      Assign later
                    </SelectItem>

                    {availableMachines.map((machine) => (
                      <SelectItem
                        key={machine.id}
                        value={machine.id}
                      >
                        {machine.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </JobFormField>

              <JobFormField
                label="Operator"
                error={errors.operatorId?.message}
              >
                <Controller
                  control={control}
                  name="operatorId"
                  render={({ field }) => (
                    <Select
                      disabled={!values.machineId}
                      value={field.value || 'default'}
                      onValueChange={(value) =>
                        field.onChange(
                          value === 'default' ? '' : value,
                        )
                      }
                    >
                      <SelectTrigger
                        aria-label="Select operator"
                        className="h-10 w-full bg-background px-3"
                      >
                        <SelectValue />
                      </SelectTrigger>

                      <SelectContent>
                        <SelectItem value="default">
                          {selectedMachine?.assignedOperatorId
                            ? 'Use machine default'
                            : 'Select operator'}
                        </SelectItem>

                        {operators.map((operator) => (
                          <SelectItem
                            key={operator.id}
                            value={operator.id}
                          >
                            {operator.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </JobFormField>
            </div>

            {selectedMachine ? (
              <div className="rounded-lg border bg-muted/30 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-card">
                    <Printer className="size-5 text-primary" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">
                      {selectedMachine.name}
                    </p>

                    <p className="mt-1 font-mono text-xs text-muted-foreground">
                      {selectedMachine.machineNumber}
                    </p>
                  </div>

                  <span className="rounded-md bg-[#e4f2ec] px-2 py-1 text-xs font-medium text-[#267d68]">
                    Available
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4 border-t pt-3">
                  <div>
                    <p className="text-[11px] text-muted-foreground">
                      Print width
                    </p>

                    <p className="mt-1 text-xs font-medium">
                      {selectedMachine.maxPrintWidthFt
                        ? `${selectedMachine.maxPrintWidthFt} ft`
                        : 'Not specified'}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] text-muted-foreground">
                      Assigned operator
                    </p>

                    <p className="mt-1 text-xs font-medium">
                      {selectedOperator?.name ??
                        'Not assigned'}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-2 rounded-lg bg-muted/50 p-3">
                <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

                <p className="text-xs leading-relaxed text-muted-foreground">
                  The job will remain unassigned until a machine
                  and operator are allocated.
                </p>
              </div>
            )}

            {machineWidthWarning && (
              <div className="flex items-start gap-2 rounded-lg bg-[#fff3db] p-3 text-[#b45309]">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />

                <p className="text-xs leading-relaxed">
                  Both print dimensions exceed the selected
                  machine's maximum print width. Panel splitting
                  or another machine may be required.
                </p>
              </div>
            )}
          </JobFormSection>

          <JobFormSection
            step={6}
            title="Delivery and priority"
            description="Set the expected delivery date and production urgency."
            icon={CalendarDays}
          >
            <JobFormField
              label="Delivery deadline"
              htmlFor="job-due-date"
              required
              error={errors.dueDate?.message}
            >
              <Input
                id="job-due-date"
                className="h-10 bg-background px-3"
                type="date"
                min={getBusinessDateKey()}
                {...register('dueDate')}
              />
            </JobFormField>

            <JobFormField label="Job priority">
              <div className="grid grid-cols-2 gap-3">
                {(['normal', 'urgent'] as const).map(
                  (priority) => (
                    <button
                      key={priority}
                      type="button"
                      aria-pressed={
                        values.priority === priority
                      }
                      onClick={() =>
                        setValue('priority', priority, {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                      className={cn(
                        'flex items-center gap-3 rounded-lg border p-4 text-left transition-colors hover:border-primary/50',
                        values.priority === priority &&
                          'border-primary bg-accent/30',
                      )}
                    >
                      <div
                        className={cn(
                          'flex size-9 shrink-0 items-center justify-center rounded-lg',
                          priority === 'urgent'
                            ? 'bg-[#feecec] text-[#b91c1c]'
                            : 'bg-muted text-muted-foreground',
                        )}
                      >
                        <Flag className="size-4" />
                      </div>

                      <span className={cn('flex size-5 shrink-0 items-center justify-center rounded border-2 border-foreground/40 bg-background shadow-sm', values.priority === priority && 'border-primary bg-primary')}>
                        {values.priority === priority && <span className="size-2 rounded-sm bg-primary-foreground" />}
                      </span>

                      <div>
                        <p className="text-sm font-semibold capitalize">
                          {priority}
                        </p>

                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {priority === 'urgent'
                            ? 'Priority handling'
                            : 'Standard queue'}
                        </p>
                      </div>

                    </button>
                  ),
                )}
              </div>
            </JobFormField>
          </JobFormSection>

          <JobFormSection
            step={7}
            title="Production notes"
            description="Add special instructions for the production team."
            icon={FileText}
          >
            <JobFormField
              label="Additional instructions"
              htmlFor="job-notes"
              error={errors.notes?.message}
            >
              <Textarea
                id="job-notes"
                className="bg-background px-3"
                rows={4}
                maxLength={1000}
                placeholder="Colour preferences, cutting instructions, packaging requirements..."
                {...register('notes')}
              />

              <p className="text-right text-[11px] text-muted-foreground">
                {values.notes.length}/1000
              </p>
            </JobFormField>
          </JobFormSection>

          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-[#f5c2c2] bg-[#feecec] p-4"
            >
              <AlertTriangle className="size-5 shrink-0 text-[#b91c1c]" />

              <div>
                <p className="text-sm font-semibold text-[#b91c1c]">
                  Unable to create job
                </p>

                <p className="mt-1 text-xs text-[#b91c1c]">
                  {submitError}
                </p>
              </div>
            </div>
          )}

          <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card/95 p-4 shadow-lg backdrop-blur">
            <p className="text-xs text-muted-foreground">
              Fields marked with * are required.
            </p>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={handleLeave}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? 'Creating job...'
                  : 'Create job'}
              </Button>
            </div>
          </div>
        </form>

        <aside className="min-w-0 space-y-4 xl:sticky xl:top-0">
          <CreateJobSummary
            values={values}
            customer={selectedCustomer}
            product={selectedProduct}
            machine={selectedMachine}
            operator={selectedOperator}
            finishingOptions={selectedFinishingOptions}
            isSubmitting={isSubmitting}
          />

          {submitError && (
            <p
              role="alert"
              className="rounded-lg bg-[#feecec] p-3 text-xs text-[#b91c1c]"
            >
              {submitError}
            </p>
          )}

          <div className="rounded-xl border bg-card p-4">
            <p className="text-xs font-semibold">
              What happens next?
            </p>

            <div className="mt-4 space-y-4">
              {[
                'Job number generated',
                'Production record created',
                'Machine assignment',
                'Printing and finishing',
                'Customer delivery',
              ].map((step, index) => (
                <div
                  key={step}
                  className="flex items-center gap-3"
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-semibold text-muted-foreground">
                    {index + 1}
                  </span>

                  <p className="text-xs text-muted-foreground">
                    {step}
                  </p>
                </div>
              ))}
            </div>

            <Link
              to="/production"
              onClick={(event) => {
                if (isDirty) {
                  event.preventDefault()

                  toastUnsavedForm()
                }
              }}
              className="mt-5 inline-flex text-xs font-medium text-[#b74a20] hover:underline"
            >
              View production floor
            </Link>
          </div>
        </aside>
      </div>

      {confirmation !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirmation-title"
            aria-describedby="confirmation-description"
            className="w-full max-w-lg rounded-lg border bg-background p-6 shadow-lg"
          >
            <h2 id="confirmation-title" className="text-lg font-semibold">
              {confirmation === 'reset'
                ? 'Reset job form?'
                : 'Discard unsaved job?'}
            </h2>

            <p id="confirmation-description" className="mt-2 text-sm text-muted-foreground">
              All unsaved information entered in this form
              will be lost. This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setConfirmation(null)}
              >
                Continue editing
              </Button>

              <Button
                type="button"
                onClick={() => {
                  if (confirmation === 'reset') {
                    resetForm()
                  } else {
                    navigate('/jobs')
                  }

                  setConfirmation(null)
                }}
              >
                {confirmation === 'reset'
                  ? 'Reset form'
                  : 'Discard job'}
              </Button>
            </div>
          </div>
        </div>
      )}

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
        <p className="text-xs text-muted-foreground">
          Quality Digital Signs · PrintFlow
        </p>

        <p className="text-xs text-muted-foreground">
          From order to delivery.
        </p>
      </footer>
    </main>
  )
}

function toastUnsavedForm() {
  window.alert(
    'Save or discard the current job before opening the production floor.',
  )
}
