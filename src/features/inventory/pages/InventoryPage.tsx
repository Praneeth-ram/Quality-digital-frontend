import { useState } from 'react'

import { Navigate } from 'react-router-dom'

import {
  Package,
  PackagePlus,
  Upload,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Warehouse,
} from 'lucide-react'

import { Button } from '@/components/ui/button'

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'

import InventoryOverview from '../components/InventoryOverview'
import InventoryAlerts from '../components/InventoryAlerts'
import InventoryToolbar from '../components/InventoryToolbar'
import InventoryTable from '../components/InventoryTable'
import InventoryFormDialog from '../components/InventoryFormDialog'
import StockMovementDialog from '../components/StockMovementDialog'
import InventoryDetailsSheet from '../components/InventoryDetailsSheet'
import InventoryImportDialog from '../components/InventoryImportDialog'
import StockTransactionHistory from '../components/StockTransactionHistory'

import { useInventory } from '../hooks/useInventory'

import type {
  InventoryItem,
  StockTransactionType,
} from '@/types/inventorytypes'

export default function InventoryPage() {
  const inventory = useInventory()

  const [tab, setTab] = useState('materials')

  const [showCreate, setShowCreate] = useState(false)
  const [showImport, setShowImport] = useState(false)

  const [editingId, setEditingId] =
    useState<string | null>(null)

  const [movement, setMovement] = useState<{
    itemId: string
    type: StockTransactionType
  } | null>(null)

  const editingItem = inventory.items.find(
    (item) => item.id === editingId,
  )

  const movementItem = inventory.items.find(
    (item) => item.id === movement?.itemId,
  )

  function openEdit(item: InventoryItem) {
    inventory.setSelectedItemId(null)
    setEditingId(item.id)
  }

  function openMovement(
    item: InventoryItem,
    type: StockTransactionType,
  ) {
    inventory.setSelectedItemId(null)

    setMovement({
      itemId: item.id,
      type,
    })
  }

  if (!inventory.user) {
    return <Navigate to="/login" replace />
  }

  if (!inventory.canManage) {
    return <Navigate to="/unauthorized" replace />
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Warehouse className="size-4 text-primary" />

            <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Material management
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Inventory
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Monitor materials, stock levels and production consumption.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => setShowImport(true)}
          >
            <Upload className="size-4" />
            Bulk import
          </Button>

          <Button onClick={() => setShowCreate(true)}>
            <PackagePlus className="size-4" />
            Add material
          </Button>
        </div>
      </header>

      <section className="relative overflow-hidden rounded-xl bg-[#18211f] p-5 text-white sm:p-6">
        <div className="relative z-10 max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#e96532]">
            Inventory control
          </p>

          <h2 className="mt-2 text-xl font-semibold sm:text-2xl">
            Keep production supplied.
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-white/60">
            Track incoming materials, job-linked consumption and current stock balances from one workspace.
          </p>
        </div>

        <Package
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-12 size-48 rotate-12 text-white/5"
          strokeWidth={1}
        />
      </section>

      <InventoryOverview
        metrics={inventory.metrics}
        selected={inventory.status}
        onSelect={(value) => {
          inventory.setStatus(value)
          setTab('materials')
        }}
        onViewTransactions={() =>
          setTab('transactions')
        }
      />

      <InventoryAlerts
        items={inventory.items}
        onView={inventory.setSelectedItemId}
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="materials">
            <Package className="size-4" />
            Materials
          </TabsTrigger>

          <TabsTrigger value="transactions">
            <ArrowLeftRight className="size-4" />
            Stock movements
          </TabsTrigger>
        </TabsList>

        <TabsContent
          value="materials"
          className="mt-4"
        >
          <section className="overflow-hidden rounded-xl border bg-card">
            <InventoryToolbar
              search={inventory.search}
              status={inventory.status}
              category={inventory.category}
              sort={inventory.sort}
              activeFilterCount={inventory.activeFilterCount}
              total={inventory.filteredItems.length}
              onSearch={inventory.setSearch}
              onStatus={inventory.setStatus}
              onCategory={inventory.setCategory}
              onSort={inventory.setSort}
              onReset={inventory.resetFilters}
            />

            <InventoryTable
              items={inventory.paginatedItems}
              onView={inventory.setSelectedItemId}
              onEdit={openEdit}
              onMovement={openMovement}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
              <p className="text-xs text-muted-foreground">
                Showing{' '}
                {inventory.filteredItems.length === 0
                  ? 0
                  : (inventory.page - 1) *
                      inventory.pageSize + 1}
                {'–'}
                {Math.min(
                  inventory.page * inventory.pageSize,
                  inventory.filteredItems.length,
                )}
                {' of '}
                {inventory.filteredItems.length} materials
              </p>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Previous page"
                  disabled={inventory.page <= 1}
                  onClick={() =>
                    inventory.setPage(inventory.page - 1)
                  }
                >
                  <ChevronLeft className="size-4" />
                </Button>

                <span className="px-2 text-xs font-medium">
                  Page {inventory.page} of {inventory.totalPages}
                </span>

                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Next page"
                  disabled={
                    inventory.page >= inventory.totalPages
                  }
                  onClick={() =>
                    inventory.setPage(inventory.page + 1)
                  }
                >
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          </section>
        </TabsContent>

        <TabsContent
          value="transactions"
          className="mt-4"
        >
          <StockTransactionHistory
            items={inventory.items}
            transactions={inventory.transactions}
          />
        </TabsContent>
      </Tabs>

      <InventoryDetailsSheet
        item={inventory.selectedItem}
        transactions={inventory.transactions}
        onClose={() =>
          inventory.setSelectedItemId(null)
        }
        onEdit={openEdit}
        onMovement={openMovement}
      />

      {showCreate && (
        <InventoryFormDialog
          onClose={() => setShowCreate(false)}
        />
      )}

      {editingItem && (
        <InventoryFormDialog
          key={editingItem.id}
          item={editingItem}
          onClose={() => setEditingId(null)}
        />
      )}

      {movement && movementItem && (
        <StockMovementDialog
          key={`${movement.itemId}-${movement.type}`}
          item={movementItem}
          initialType={movement.type}
          onClose={() => setMovement(null)}
        />
      )}

      {showImport && (
        <InventoryImportDialog
          onClose={() => setShowImport(false)}
        />
      )}
    </div>
  )
}
