import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UIState {
  sidebarCollapsed: boolean
  mobileSidebarOpen: boolean
  expandedNavigationGroups: Record<string, boolean>

  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void

  setMobileSidebarOpen: (open: boolean) => void
  setNavigationGroupExpanded: (group: string, expanded: boolean) => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileSidebarOpen: false,
      expandedNavigationGroups: {},

      toggleSidebar: () =>
        set((state) => ({
          sidebarCollapsed: !state.sidebarCollapsed,
        })),

      setSidebarCollapsed: (collapsed) =>
        set({ sidebarCollapsed: collapsed }),

      setMobileSidebarOpen: (open) =>
        set({ mobileSidebarOpen: open }),

      setNavigationGroupExpanded: (group, expanded) =>
        set((state) => ({
          expandedNavigationGroups: {
            ...state.expandedNavigationGroups,
            [group]: expanded,
          },
        })),
    }),
    {
      name: 'quality-digital-ui',

      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        expandedNavigationGroups: state.expandedNavigationGroups,
      }),
    },
  ),
)
