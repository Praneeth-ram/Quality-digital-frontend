import { NavLink } from 'react-router-dom'
import { MapPin } from 'lucide-react'

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

import BrandLogo from '@/components/layout/BrandLogo'
import UserMenu from '@/components/layout/UserMenu'

import { navigationGroups } from '@/config/navigation'
import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'
import { cn } from '@/lib/utils'

interface SidebarProps {
  mobile?: boolean
}

export default function Sidebar({
  mobile = false,
}: SidebarProps) {
  const user = useAuthStore((state) => state.user)

  const sidebarCollapsed = useUIStore(
    (state) => state.sidebarCollapsed,
  )

  const setMobileSidebarOpen = useUIStore(
    (state) => state.setMobileSidebarOpen,
  )

  const collapsed = mobile ? false : sidebarCollapsed

  const visibleGroups = navigationGroups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => user && item.roles.includes(user.role),
      ),
    }))
    .filter((group) => group.items.length > 0)

  return (
    <aside
      className={cn(
        'flex h-full shrink-0 flex-col overflow-hidden',
        'bg-sidebar text-sidebar-foreground',
        'transition-[width] duration-200 motion-reduce:transition-none',
        mobile
          ? 'w-full'
          : collapsed
            ? 'w-[var(--sidebar-collapsed-width)]'
            : 'w-[var(--sidebar-width)]',
      )}
    >
      {/* Brand */}
      <div className="flex h-[var(--header-height)] shrink-0 items-center border-b border-sidebar-border px-4">
        <BrandLogo
          collapsed={collapsed}
          className="w-full"
        />
      </div>

      {/* Workspace */}
      {!collapsed && (
        <div className="px-3 pt-4 pb-2">
          <div className="flex items-center gap-3 rounded-lg border border-sidebar-border bg-sidebar-accent/50 p-3">
            <MapPin className="size-4 shrink-0 text-primary" />

            <div className="min-w-0">
              <p className="text-xs font-semibold">
                Triplicane
              </p>

              <p className="mt-0.5 text-[11px] opacity-60">
                Production workspace
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav
  aria-label="Main navigation"
  className="sidebar-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-3"
>
        <div className="space-y-5">
          {visibleGroups.map((group) => (
            <div key={group.label}>
              {!collapsed && (
                <p className="mb-2 px-2 text-[10px] font-semibold tracking-widest uppercase opacity-50">
                  {group.label}
                </p>
              )}

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon

                  if (!item.enabled) {
                    return (
                      <Tooltip key={item.path}>
                        <TooltipTrigger asChild>
                          <div
                            aria-disabled="true"
                            className={cn(
                            'flex w-full min-w-0 items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors',
                            'hover:bg-sidebar-accent',
                            collapsed && 'justify-center px-0',
                            )}
                          >
                            <Icon className="size-4 shrink-0" />

                            {!collapsed && (
                              <span className="truncate text-sm">
                                {item.label}
                              </span>
                            )}
                          </div>
                        </TooltipTrigger>

                        <TooltipContent side="right">
                          {item.label} — Coming soon
                        </TooltipContent>
                      </Tooltip>
                    )
                  }

                  const link = (
                    <NavLink
                      to={item.path}
                      end={item.path !== '/customers'}
                      aria-label={item.label}
                      onClick={() => {
                        if (mobile) {
                          setMobileSidebarOpen(false)
                        }
                      }}
                      className={({ isActive }) =>
                        cn(
                          'flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors',
                          collapsed && 'justify-center px-0',
                          isActive
                            ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                            : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                        )
                      }
                    >
                      <Icon
                        className="size-[18px] shrink-0"
                        strokeWidth={1.8}
                      />

                      {!collapsed && (
                        <span className="truncate">
                          {item.label}
                        </span>
                      )}
                    </NavLink>
                  )

                  if (collapsed) {
                    return (
                      <Tooltip key={item.path}>
                        <TooltipTrigger asChild>
                          {link}
                        </TooltipTrigger>

                        <TooltipContent side="right">
                          {item.label}
                        </TooltipContent>
                      </Tooltip>
                    )
                  }

                  return (
                    <div key={item.path}>
                      {link}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>

      {/* User profile */}
      <div className="w-full min-w-0 shrink-0 overflow-hidden border-t border-sidebar-border px-3 py-2">
  <UserMenu collapsed={collapsed} />
</div>
    </aside>
  )
}