import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { useAuthStore } from '@/stores/authStore'
import { useJobStore } from '@/stores/jobStore'

import { pricingService } from '@/services/mock/pricingservice'

import type {
  ProductRate,
  FinishingRate,
  DetailedJobPricing,
  JobPricingInput,
  PricingAuditEntry,
  PricingUnit,
} from '@/features/pricing/types/pricingtypes'

interface PricingState {
  initialized: boolean

  productRates: ProductRate[]
  finishingRates: FinishingRate[]
  jobPricing: DetailedJobPricing[]
  auditHistory: PricingAuditEntry[]

  initialize: () => void

  saveJobPricing: (
    input: JobPricingInput,
  ) => DetailedJobPricing

  updateProductRate: (
    productId: string,
    rate: number,
  ) => ProductRate

  updateFinishingRate: (
    finishingOptionId: string,
    rate: number,
    unit: PricingUnit,
  ) => FinishingRate
}

function getOwner() {
  const { user, isAuthenticated } =
    useAuthStore.getState()

  if (
    !isAuthenticated ||
    !user?.isActive ||
    user.role !== 'super_admin'
  ) {
    throw new Error('Owner access required.')
  }

  return user
}

export const usePricingStore =
  create<PricingState>()(
    persist(
      (set, get) => ({
        initialized: false,

        productRates: [],
        finishingRates: [],
        jobPricing: [],
        auditHistory: [],

        initialize: () => {
          const user = getOwner()

          if (get().initialized) return

          const data =
            pricingService.getInitialData(user)

          set({
            ...data,
            initialized: true,
          })
        },

        saveJobPricing: (input) => {
          const user = getOwner()

          get().initialize()

          const job = useJobStore
            .getState()
            .jobs.find(
              (item) => item.id === input.jobId,
            )

          if (!job) {
            throw new Error('Job not found.')
          }

          const existing = get().jobPricing.find(
            (item) => item.jobId === input.jobId,
          )

          const result =
            pricingService.saveJobPricing(
              job,
              input,
              existing,
              user,
            )

          set((state) => ({
            jobPricing: [
              result.pricing,
              ...state.jobPricing.filter(
                (item) => item.jobId !== job.id,
              ),
            ],

            auditHistory: [
              result.audit,
              ...state.auditHistory,
            ],
          }))

          return structuredClone(result.pricing)
        },

        updateProductRate: (productId, rate) => {
          const user = getOwner()

          get().initialize()

          const existing = get().productRates.find(
            (item) => item.productId === productId,
          )

          const result =
            pricingService.updateProductRate(
              productId,
              rate,
              existing,
              user,
            )

          set((state) => ({
            productRates: [
              ...state.productRates.filter(
                (item) => item.productId !== productId,
              ),
              result.rate,
            ],

            auditHistory: [
              result.audit,
              ...state.auditHistory,
            ],
          }))

          return structuredClone(result.rate)
        },

        updateFinishingRate: (
          finishingOptionId,
          rate,
          unit,
        ) => {
          const user = getOwner()

          get().initialize()

          const existing =
            get().finishingRates.find(
              (item) =>
                item.finishingOptionId ===
                finishingOptionId,
            )

          const result =
            pricingService.updateFinishingRate(
              finishingOptionId,
              rate,
              unit,
              existing,
              user,
            )

          set((state) => ({
            finishingRates: [
              ...state.finishingRates.filter(
                (item) =>
                  item.finishingOptionId !==
                  finishingOptionId,
              ),
              result.rate,
            ],

            auditHistory: [
              result.audit,
              ...state.auditHistory,
            ],
          }))

          return structuredClone(result.rate)
        },
      }),

      {
        name: 'quality-digital-pricing',

        version: 1,

        partialize: (state) => ({
          initialized: state.initialized,
          productRates: state.productRates,
          finishingRates: state.finishingRates,
          jobPricing: state.jobPricing,
          auditHistory: state.auditHistory,
        }),
      },
    ),
  )