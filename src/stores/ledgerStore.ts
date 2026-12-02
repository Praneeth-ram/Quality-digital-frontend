import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { useAuthStore } from '@/stores/authStore'
import { useFinanceStore } from '@/stores/financeStore'

import type { LedgerEntry } from '@/features/ledger/types/ledgertypes'

interface LedgerState {
  manualEntries: LedgerEntry[]
  addManualEntry: (
    customerId: string,
    type: 'manual_debit' | 'manual_credit',
    amount: number,
    description: string,
    entryDate: string,
  ) => LedgerEntry
  getEntries: () => LedgerEntry[]
}

function getOwner() {
  const { user, isAuthenticated } = useAuthStore.getState()
  if (!isAuthenticated || !user?.isActive || user.role !== 'super_admin') {
    throw new Error('Owner access required.')
  }
  return user
}

export const useLedgerStore = create<LedgerState>()(
  persist(
    (set, get) => ({
      manualEntries: [],

      addManualEntry: (customerId, type, amount, description, entryDate) => {
        const user = getOwner()
        if (!customerId) throw new Error('Customer is required.')
        if (!Number.isInteger(amount) || amount <= 0) {
          throw new Error('Amount must be a positive integer in paise.')
        }
        if (!description.trim()) throw new Error('Description is required.')
        if (!Number.isFinite(new Date(entryDate).getTime())) {
          throw new Error('Valid entry date is required.')
        }

        const entry: LedgerEntry = {
          id: crypto.randomUUID(),
          sourceId: `manual-${crypto.randomUUID()}`,
          customerId,
          type,
          amount,
          description: description.trim(),
          entryDate,
          createdBy: user.id,
          isAutomatic: false,
        }

        set((state) => ({
          manualEntries: [entry, ...state.manualEntries],
        }))
        return structuredClone(entry)
      },

      getEntries: () => {
        getOwner()
        const finance = useFinanceStore.getState()
        const automatic: LedgerEntry[] = []

        for (const invoice of finance.invoices) {
          if (invoice.status !== 'issued') continue
          automatic.push({
            id: `invoice-${invoice.id}`,
            sourceId: invoice.id,
            customerId: invoice.customerId,
            type: 'invoice',
            amount: invoice.totalAmount,
            description: `Issued invoice ${invoice.invoiceNumber}`,
            entryDate: invoice.issuedAt ?? invoice.createdAt,
            createdBy: invoice.issuedBy ?? invoice.createdBy,
            isAutomatic: true,
          })
        }

        for (const payment of finance.payments) {
          automatic.push({
            id: `payment-${payment.id}`,
            sourceId: payment.id,
            customerId: payment.customerId,
            type: 'payment',
            amount: payment.amount,
            description: `Payment ${payment.reference ?? payment.id}`,
            entryDate: payment.receivedAt,
            createdBy: 'USR-001',
            isAutomatic: true,
          })
        }

        return [...get().manualEntries, ...automatic].sort(
          (a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime(),
        )
      },
    }),
    {
      name: 'quality-digital-ledger',
      version: 1,
      partialize: (state) => ({ manualEntries: state.manualEntries }),
    },
  ),
)
