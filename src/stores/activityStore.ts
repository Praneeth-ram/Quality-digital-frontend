import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { useAuthStore } from '@/stores/authStore'
import { useJobStore } from '@/stores/jobStore'
import { useCustomerStore } from '@/stores/customerStore'
import { useInventoryStore } from '@/stores/inventoryStore'
import { useFinanceStore } from '@/stores/financeStore'

import type { ActivityEntry, ActivityEntity } from '@/features/activity/types/activitytypes'

interface ActivityState {
  customEntries: ActivityEntry[]
  record: (
    action: string,
    entity: ActivityEntity,
    entityId: string,
    previousValue?: string,
    newValue?: string,
    sensitive?: boolean,
  ) => ActivityEntry
  getEntries: () => ActivityEntry[]
}

function currentActor() {
  const { user, isAuthenticated } = useAuthStore.getState()
  if (!isAuthenticated || !user?.isActive) throw new Error('Authentication required.')
  return user
}

export const useActivityStore = create<ActivityState>()(
  persist(
    (set, get) => ({
      customEntries: [],

      record: (action, entity, entityId, previousValue, newValue, sensitive = false) => {
        const actor = currentActor()
        const entry: ActivityEntry = {
          id: crypto.randomUUID(),
          actorId: actor.id,
          actorName: actor.name,
          action,
          entity,
          entityId,
          timestamp: new Date().toISOString(),
          previousValue,
          newValue,
          sensitive,
        }
        set((state) => ({ customEntries: [entry, ...state.customEntries] }))
        return structuredClone(entry)
      },

      getEntries: () => {
        const actor = useAuthStore.getState().user
        if (!actor?.isActive) return []

        const entries: ActivityEntry[] = [...get().customEntries]

        for (const job of useJobStore.getState().jobs) {
          for (const change of job.statusHistory) {
            entries.push({
              id: `job-status-${change.id}`,
              actorId: change.changedBy,
              actorName: change.changedBy,
              action: 'Job status changed',
              entity: 'job',
              entityId: job.id,
              timestamp: change.changedAt,
              previousValue: change.previousStatus ?? undefined,
              newValue: change.newStatus,
              sensitive: false,
            })
          }
        }

        for (const customer of useCustomerStore.getState().customers) {
          entries.push({
            id: `customer-${customer.id}`,
            actorId: 'customer-system',
            actorName: 'Customer record',
            action: 'Customer record available',
            entity: 'customer',
            entityId: customer.id,
            timestamp: customer.createdAt,
            previousValue: undefined,
            newValue: customer.name,
            sensitive: false,
          })
        }

        for (const transaction of useInventoryStore.getState().transactions) {
          entries.push({
            id: `inventory-${transaction.id}`,
            actorId: transaction.performedBy,
            actorName: transaction.performedBy,
            action: `Inventory ${transaction.type}`,
            entity: 'inventory',
            entityId: transaction.inventoryItemId,
            timestamp: transaction.createdAt,
            previousValue: String(transaction.previousStock),
            newValue: String(transaction.newStock),
            sensitive: false,
          })
        }

        for (const audit of useFinanceStore.getState().billingAuditHistory) {
          entries.push({
            id: `invoice-audit-${audit.id}`,
            actorId: audit.performedBy,
            actorName: audit.performedBy,
            action: audit.action,
            entity: 'invoice',
            entityId: audit.invoiceId,
            timestamp: audit.performedAt,
            sensitive: true,
          })
        }

        if (actor.role !== 'super_admin') {
          return entries.filter((entry) => !entry.sensitive)
        }
        return entries.sort(
          (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
        )
      },
    }),
    {
      name: 'quality-digital-activity',
      version: 1,
      partialize: (state) => ({ customEntries: state.customEntries }),
    },
  ),
)
