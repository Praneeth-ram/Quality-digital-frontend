import { Navigate } from 'react-router-dom'
import { Info, Factory } from 'lucide-react'

import JobDetailsSheet from '@/features/jobs/components/JobDetailsSheet'

import { useProductionFloor } from '../hooks/useProductionFloor'

import ProductionHeader from '../components/ProductionHeader'
import ProductionMetricsCards from '../components/ProductionMetricsCards'
import ProductionAttentionBar from '../components/ProductionAttentionBar'
import ProductionToolbar from '../components/ProductionToolbar'
import ProductionMachineGrid from '../components/ProductionMachineGrid'
import ProductionQueueTable from '../components/ProductionQueueTable'
import UnassignedJobsPanel from '../components/UnassignedJobsPanel'
import MachineDetailsDrawer from '../components/MachineDetailsDrawer'
import type { MachineOverview } from '@/services/mock/productionservice'
import { useState } from 'react'

export default function ProductionFloorPage() {
  const [selectedMachine, setSelectedMachine] = useState<MachineOverview | null>(null)
  const {
    user,
    now,

    view,
    changeView,

    machines,
    operators,

    overview,
    filteredOverview,

    queuedJobs,
    filteredQueue,

    unassignedJobs,
    filteredUnassigned,

    metrics,

    filters,
    updateFilter,
    resetFilters,

    selectedJob,
    setSelectedJobId,

    canAssign,
    canManageMachines,
  } = useProductionFloor()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!user.isActive) {
    return <Navigate to="/unauthorized" replace />
  }

  return (
    <main className="min-w-0 space-y-6 pb-6">
      <ProductionHeader now={now} />

      {/* workspace banner intentionally omitted */}
      {false && <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-[#18211f] p-4 text-white">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-white/10">
            <Factory className="size-5 text-[#f59a76]" />
          </div>

          <div>
            <p className="text-sm font-semibold">
              Digital production workspace
            </p>

            <p className="mt-1 text-xs text-[#b6c1ba]">
              Quality Digital Signs · Triplicane
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/5 px-3 py-2 text-xs text-[#d1dad4]">
          <Info className="size-3.5" />

          Manually managed machine statuses
        </span>
      </div>}

      <ProductionMetricsCards
        metrics={metrics}
      />

      <ProductionAttentionBar
        metrics={metrics}
        onViewQueue={() => changeView('queue')}
        onViewUnassigned={() => {
          if (canAssign) {
            changeView('unassigned')
          }
        }}
        onViewUrgent={() => {
          changeView('machines')
          updateFilter('priority', 'urgent')
        }}
      />

      <ProductionToolbar
        view={view}
        filters={filters}
        machines={machines}
        operators={operators}
        counts={{
          machines: overview.length,
          queue: queuedJobs.length,
          unassigned: unassignedJobs.length,
        }}
        canAssign={canAssign}
        onViewChange={changeView}
        onFilterChange={updateFilter}
        onReset={resetFilters}
      />

      {view === 'machines' && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold">
                Machine floor
              </h2>

              <p className="mt-1 text-xs text-muted-foreground">
                Current production and waiting jobs by machine.
              </p>
            </div>

            <span className="text-xs text-muted-foreground">
              Showing {filteredOverview.length} of{' '}
              {overview.length} machines
            </span>
          </div>

          <ProductionMachineGrid
            overview={filteredOverview}
            now={now}
            canManage={canManageMachines}
            onViewJob={setSelectedJobId}
            onViewMachine={setSelectedMachine}
            onReset={resetFilters}
          />
        </>
      )}

      {view === 'queue' && (
        <ProductionQueueTable
          jobs={filteredQueue}
          machines={machines}
          now={now}
          onViewJob={setSelectedJobId}
          onReset={resetFilters}
        />
      )}

      {view === 'unassigned' && canAssign && (
        <UnassignedJobsPanel
          jobs={filteredUnassigned}
          totalJobs={unassignedJobs.length}
          now={now}
          onViewJob={setSelectedJobId}
          onReset={resetFilters}
        />
      )}

      <JobDetailsSheet
        job={selectedJob}
        user={user}
        machines={machines}
        onClose={() => setSelectedJobId(null)}
      />

      <MachineDetailsDrawer
        overview={selectedMachine}
        now={now}
        canManage={canManageMachines}
        onClose={() => setSelectedMachine(null)}
        onViewJob={setSelectedJobId}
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
