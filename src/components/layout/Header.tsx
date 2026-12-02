import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Bell,
  Plus,
} from 'lucide-react'

import { useNavigate } from 'react-router-dom'

import { Button } from '@/components/ui/button'

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

import Breadcrumbs from '@/components/layout/Breadcrumbs'
import { useUIStore } from '@/stores/uiStore'
import { useAuthStore } from '@/stores/authStore'

export default function Header() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const canCreateJob = user?.role === 'super_admin' || user?.role === 'admin'

  const collapsed = useUIStore(
    (state) => state.sidebarCollapsed,
  )

  const toggleSidebar = useUIStore(
    (state) => state.toggleSidebar,
  )

  const setMobileSidebarOpen = useUIStore(
    (state) => state.setMobileSidebarOpen,
  )

  return (
    <header className="flex h-[var(--header-height)] shrink-0 items-center justify-between gap-3 border-b bg-card px-4 md:px-6">
      {/* Navigation controls */}
      <div className="flex min-w-0 items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label="Open navigation"
          onClick={() => setMobileSidebarOpen(true)}
        >
          <Menu className="size-5" />
        </Button>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="hidden lg:inline-flex"
              aria-label={
                collapsed
                  ? 'Expand sidebar'
                  : 'Collapse sidebar'
              }
              aria-expanded={!collapsed}
              onClick={toggleSidebar}
            >
              {collapsed ? (
                <PanelLeftOpen className="size-5" />
              ) : (
                <PanelLeftClose className="size-5" />
              )}
            </Button>
          </TooltipTrigger>

          <TooltipContent>
            {collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          </TooltipContent>
        </Tooltip>

        <div className="h-6 w-px shrink-0 bg-border" />

        <Breadcrumbs />
      </div>

      {/* Header actions */}
      <div className="flex shrink-0 items-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="hidden sm:inline-flex">
              <Button
                variant="outline"
                className="gap-2 text-muted-foreground"
                disabled
              >
                <Search className="size-4" />

                <span className="hidden xl:inline">
                  Search anything...
                </span>

                <kbd className="hidden rounded border bg-muted px-1.5 py-0.5 text-[10px] xl:inline">
                  Ctrl K
                </kbd>
              </Button>
            </span>
          </TooltipTrigger>

          <TooltipContent>
            Global search — Coming soon
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <span className="inline-flex">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Notifications"
                disabled
              >
                <Bell className="size-5" />
              </Button>
            </span>
          </TooltipTrigger>

          <TooltipContent>
            Notifications — Coming soon
          </TooltipContent>
        </Tooltip>

        <div className="hidden h-6 w-px bg-border sm:block" />

        {canCreateJob && <Button
          className="gap-2"
          aria-label="Create new job"
          onClick={() => navigate('/jobs/create')}
        >
          <Plus className="size-4" />

          <span className="hidden sm:inline">
            Create Job
          </span>
        </Button>}
      </div>
    </header>
  )
}