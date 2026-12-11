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

      <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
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