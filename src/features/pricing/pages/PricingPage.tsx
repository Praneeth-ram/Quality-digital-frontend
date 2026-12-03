import {
  Navigate,
  useSearchParams,
} from 'react-router-dom'

import {
  LockKeyhole,
  Tags,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
} from 'lucide-react'

import { Button } from '@/components/ui/button'

import { usePricing } from '../hooks/usePricing'

import PricingOverview from '../components/PricingOverview'
import PricingToolbar from '../components/PricingToolbar'
import JobPricingTable from '../components/JobPricingTable'
import JobPricingSheet from '../components/JobPricingSheet'
import ProductRatesPanel from '../components/ProductRatesPanel'
import FinishingRatesPanel from '../components/FinishingRatesPanel'
import PricingAuditHistory from '../components/PricingAuditHistory'

export default function PricingPage() {
  const pricing = usePricing()

  const [searchParams, setSearchParams] =
    useSearchParams()

  const selectedJobId = searchParams.get('job')

  const selectedJob = pricing.rows.find(
    (row) => row.job.id === selectedJobId,
  )?.job

  function selectJob(jobId: string) {
    pricing.setView('jobs')

    setSearchParams((current) => {
      const next = new URLSearchParams(current)

      next.set('job', jobId)

      return next
    })
  }

  function closeJob() {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)

        next.delete('job')

        return next
      },
      { replace: true },
    )
  }

  if (!pricing.isAuthenticated || !pricing.user) {
    return <Navigate to="/login" replace />
  }

  if (!pricing.canAccess) {
    return <Navigate to="/unauthorized" replace />
  }

  if (!pricing.initialized) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-muted-foreground">
        <LoaderCircle className="size-5 animate-spin" />
        Loading pricing workspace...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Tags className="size-6 text-primary" />

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Pricing Management (Super-Admin Only)
            </h1>
          </div>

          <p className="mt-2 text-sm text-muted-foreground">
            Manage product rates, finishing charges
            and job-wise pricing.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-xs font-medium">
          <LockKeyhole className="size-3.5 text-[#267d68]" />
          Owner-only workspace
        </span>
      </header>

      <section className="relative overflow-hidden rounded-xl bg-[#18211f] p-6 text-white">
        <div className="relative z-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#f5a482]">
            Financial control
          </p>

          <h2 className="mt-3 text-xl font-bold sm:text-2xl">
            Every job. Every charge. Complete visibility.
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-white/60">
            Configure base printing rates, add finishing
            charges and apply job-specific discounts.
            Saved prices remain independent of future
            catalogue rate changes.
          </p>
        </div>

        <Tags className="absolute -bottom-10 -right-5 size-48 rotate-[-15deg] text-white/5" />
      </section>

      <PricingOverview
        metrics={pricing.metrics}
        filter={pricing.filter}
        onFilterChange={(filter) => {
          pricing.setView('jobs')
          pricing.changeFilter(filter)
        }}
      />

      <PricingToolbar
        view={pricing.view}
        onViewChange={pricing.setView}
        search={pricing.search}
        onSearchChange={pricing.changeSearch}
        resultCount={pricing.filteredRows.length}
      />

      {pricing.view === 'jobs' && (
        <>
          {selectedJobId && !selectedJob && (
            <div className="flex items-center justify-between gap-3 rounded-lg border bg-card p-4 text-sm">
              <span>Selected job was not found.</span>

              <Button
                variant="outline"
                size="sm"
                onClick={closeJob}
              >
                Dismiss
              </Button>
            </div>
          )}

          <JobPricingTable
            rows={pricing.paginatedRows}
            onSelect={selectJob}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
            <p className="text-xs text-muted-foreground">
              {pricing.filteredRows.length} matching jobs
              · Page {pricing.page} of {pricing.totalPages}
            </p>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={pricing.page <= 1}
                onClick={() =>
                  pricing.setPage(pricing.page - 1)
                }
              >
                <ChevronLeft className="size-4" />
                Previous
              </Button>

              <Button
                variant="outline"
                size="sm"
                disabled={
                  pricing.page >= pricing.totalPages
                }
                onClick={() =>
                  pricing.setPage(pricing.page + 1)
                }
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        </>
      )}

      {pricing.view === 'products' && (
        <ProductRatesPanel
          rates={pricing.productRates}
        />
      )}

      {pricing.view === 'finishing' && (
        <FinishingRatesPanel
          rates={pricing.finishingRates}
        />
      )}

      {pricing.view === 'history' && (
        <PricingAuditHistory
          history={pricing.auditHistory}
        />
      )}

      {selectedJob && (
        <JobPricingSheet
          key={selectedJob.id}
          job={selectedJob}
          onClose={closeJob}
        />
      )}

      <footer className="flex items-center gap-2 text-xs text-muted-foreground">
        <LockKeyhole className="size-3.5" />

        Pricing information is restricted to the shop owner.
      </footer>
    </div>
  )
}
