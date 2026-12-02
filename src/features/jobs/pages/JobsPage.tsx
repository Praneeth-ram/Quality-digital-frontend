import { Navigate } from 'react-router-dom'

import { useJobs } from '../hooks/useJobs'

import JobsHeader from '../components/JobsHeader'
import JobOverviewCards from '../components/JobOverviewCards'
import JobsToolbar from '../components/JobsToolbar'
import JobsTable from '../components/JobsTable'
import JobsPagination from '../components/JobsPagination'
import JobDetailsSheet from '../components/JobDetailsSheet'

export default function JobsPage() {
  const {
    user,
    now,

    customers,
    products,
    machines,

    counts,
    filters,
    updateFilter,
    resetFilters,
    activeFilterCount,

    filteredJobs,
    paginatedJobs,

    page,
    pageSize,
    totalPages,
    changePage,
    changePageSize,

    selectedJob,
    setSelectedJobId,
  } = useJobs()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!user.isActive) {
    return <Navigate to="/unauthorized" replace />
  }

  const canCreate =
    user.role === 'super_admin' ||
    user.role === 'admin'

  return (
    <main className="min-w-0 space-y-6 pb-4">
      <JobsHeader
        totalJobs={counts.all}
        canCreate={canCreate}
      />

      <JobOverviewCards
        counts={counts}
        selected={filters.quickFilter}
        onSelect={(value) =>
          updateFilter('quickFilter', value)
        }
      />

      <section className="min-w-0 overflow-hidden rounded-xl border bg-card shadow-sm">
        <JobsToolbar
          filters={filters}
          counts={counts}
          customers={customers}
          products={products}
          machines={machines}
          activeFilterCount={activeFilterCount}
          onFilterChange={updateFilter}
          onReset={resetFilters}
        />

        <JobsTable
          jobs={paginatedJobs}
          machines={machines}
          now={now}
          onViewJob={setSelectedJobId}
          onReset={resetFilters}
        />

        <JobsPagination
          page={page}
          pageSize={pageSize}
          totalPages={totalPages}
          totalJobs={filteredJobs.length}
          onPageChange={changePage}
          onPageSizeChange={changePageSize}
        />
      </section>

      <JobDetailsSheet
        job={selectedJob}
        user={user}
        machines={machines}
        onClose={() => setSelectedJobId(null)}
      />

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