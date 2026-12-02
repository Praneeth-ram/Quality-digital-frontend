import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { authService } from '@/services/mock/authservice'

import type { AuthState } from '@/types/authtypes'

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (credentials) => {
        if (get().isLoading) {
          return false
        }

        set({
          isLoading: true,
          error: null,
        })

        try {
          const response = await authService.login(credentials)

          set({
            user: response.user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          })

          return true
        } catch (error) {
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error:
              error instanceof Error
                ? error.message
                : 'Something went wrong. Please try again.',
          })

          return false
        }
      },

      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        })
      },

      clearError: () => {
        set({ error: null })
      },
    }),

    {
      name: 'quality-digital-auth',

      version: 1,

      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
)