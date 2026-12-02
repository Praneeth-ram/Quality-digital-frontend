import { Navigate } from 'react-router-dom'

import {
  PackageCheck,
  ArrowRight,
  Truck,
} from 'lucide-react'

import JobDetailsSheet from '@/features/jobs/components/JobDetailsSheet'

import DeliveryHeader from '../components/DeliveryHeader'
import DeliveryOverview from '../components/DeliveryOverview'
import DeliveryToolbar from '../components/DeliveryToolbar'
import DeliveryTable from '../components/DeliveryTable'
import DeliveryPagination from '../components/DeliveryPagination'
import DeliveryConfirmationDialog from '../components/DeliveryConfirmationDialog'

import { useDeliveries } from '../hooks/useDeliveries'

export default function DeliveriesPage() {
  const {
    user,
    now,
    machines,
    customers,
    canManageDelivery,

    filters,
    updateFilter,
    resetFilters,

    metrics,
    filteredJobs,
    paginatedJobs,

    page,
    pageSize,
    totalPages,
    setPage,

    selectedJob,
    setSelectedJobId,

    confirmationJob,
    setConfirmationJobId,
  } = useDeliveries()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!canManageDelivery) {
    return <Navigate to="/unauthorized" replace />
  }

  return (
    <div className="space-y-6">
      <DeliveryHeader />

      <DeliveryOverview
        metrics={metrics}
        selected={filters.status}
        onSelect={(filter) =>
          updateFilter('status', filter)
        }
      />

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-[#e4f2ec] text-[#267d68]">
            <PackageCheck className="size-5" />
          </div>

          <div>
            <p className="text-sm font-semibold">
              Production completed
            </p>

            <p className="text-xs text-muted-foreground">
              Ready for customer delivery
            </p>
          </div>

          <ArrowRight className="mx-2 size-4 text-muted-foreground" />

          <div className="flex size-10 items-center justify-center rounded-lg bg-[#fce9df] text-[#b74a20]">
            <Truck className="size-5" />
          </div>

          <div>
            <p className="text-sm font-semibold">
              Delivered
            </p>

            <p className="text-xs text-muted-foreground">
              Final job status
            </p>
          </div>
        </div>

        <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
          Only completed jobs can be marked as delivered.
          Every delivery is recorded in the job activity history.
        </p>
      </section>

      <section className="overflow-hidden rounded-xl border bg-card">
        <DeliveryToolbar
          filters={filters}
          customers={customers}
          updateFilter={updateFilter}
          resetFilters={resetFilters}
        />

        <DeliveryTable
          jobs={paginatedJobs}
          now={now}
          canManageDelivery={canManageDelivery}
          onView={setSelectedJobId}
          onConfirm={setConfirmationJobId}
        />

        <DeliveryPagination
          page={page}
          pageSize={pageSize}
          totalPages={totalPages}
          totalItems={filteredJobs.length}
          onPageChange={setPage}
        />
      </section>

      <JobDetailsSheet
        job={selectedJob}
        user={user}
        machines={machines}
        onClose={() => setSelectedJobId(null)}
      />

      {confirmationJob && (
        <DeliveryConfirmationDialog
          key={confirmationJob.id}
          job={confirmationJob}
          onClose={() =>
            setConfirmationJobId(null)
          }
        />
      )}
    </div>
  )
}