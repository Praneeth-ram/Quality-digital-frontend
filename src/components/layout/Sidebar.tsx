import { useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { ChevronDown, MapPin } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import BrandLogo from '@/components/layout/BrandLogo'
import UserMenu from '@/components/layout/UserMenu'
import { navigationGroups } from '@/config/navigation'
import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'
import { cn } from '@/lib/utils'

interface SidebarProps { mobile?: boolean }

export default function Sidebar({ mobile = false }: SidebarProps) {
  const user = useAuthStore((state) => state.user)
  const location = useLocation()
  const collapsed = mobile ? false : useUIStore((state) => state.sidebarCollapsed)
  const expandedGroups = useUIStore((state) => state.expandedNavigationGroups)
  const setGroupExpanded = useUIStore((state) => state.setNavigationGroupExpanded)
  const setMobileSidebarOpen = useUIStore((state) => state.setMobileSidebarOpen)

  const visibleGroups = navigationGroups
    .map((group) => ({ ...group, items: group.items.filter((item) => user && item.roles.includes(user.role)) }))
    .filter((group) => group.items.length > 0)

  useEffect(() => {
    const activeGroup = visibleGroups.find((group) => group.items.some((item) =>
      item.path === '/customers' ? location.pathname.startsWith('/customers') : location.pathname === item.path,
    ))
    if (activeGroup && expandedGroups[activeGroup.label] !== true) setGroupExpanded(activeGroup.label, true)
  }, [location.pathname, expandedGroups, setGroupExpanded])

  return (
    <aside className={cn('flex h-full shrink-0 flex-col overflow-hidden bg-[#17231E] text-[#E3EBE6] transition-[width] duration-200 motion-reduce:transition-none', mobile ? 'w-full' : collapsed ? 'w-[70px]' : 'w-[248px]')}>
      <div className="flex h-[var(--header-height)] shrink-0 items-center border-b border-[#304039] px-4">
        <BrandLogo collapsed={collapsed} className="w-full" />
      </div>

      {!collapsed && (
        <div className="shrink-0 px-3 pt-4 pb-2">
          <div className="flex items-center gap-3 rounded-lg border border-[#304039] bg-[#22312A] p-3">
            <MapPin className="size-[18px] shrink-0 text-[#ED783E]" />
            <div className="min-w-0"><p className="text-xs font-semibold">Triplicane</p><p className="mt-0.5 text-[11px] text-[#8C9E94]">Production workspace</p></div>
          </div>
        </div>
      )}

      <nav aria-label="Main navigation" className="sidebar-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-3">
        <div className="space-y-3">
          {visibleGroups.map((group) => {
            const isExpanded = expandedGroups[group.label] ?? true
            return (
              <section key={group.label}>
                {!collapsed && <button type="button" onClick={() => setGroupExpanded(group.label, !isExpanded)} className="mb-1 flex w-full items-center justify-between rounded-md px-2 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#8C9E94] uppercase transition-colors hover:text-[#E3EBE6]" aria-expanded={isExpanded}>{group.label}<ChevronDown className={cn('size-3.5 transition-transform duration-200', !isExpanded && '-rotate-90')} /></button>}
                {(collapsed || isExpanded) && <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon
                    const link = <NavLink to={item.path} end={item.path !== '/customers'} aria-label={item.label} onClick={() => mobile && setMobileSidebarOpen(false)} className={({ isActive }) => cn('group relative flex h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-colors duration-200', collapsed && 'justify-center px-0', isActive ? 'bg-[#30443A] text-[#ED783E] after:absolute after:right-0 after:top-2 after:h-6 after:w-0.5 after:rounded-full after:bg-[#ED783E]' : 'text-[#E3EBE6] hover:bg-[#22312A] hover:text-white')}><Icon className="size-[18px] shrink-0" strokeWidth={1.8} />{!collapsed && <span className="whitespace-nowrap">{item.label}</span>}</NavLink>
                    return collapsed ? <Tooltip key={item.path}><TooltipTrigger asChild>{link}</TooltipTrigger><TooltipContent side="right">{item.label}</TooltipContent></Tooltip> : <div key={item.path}>{link}</div>
                  })}
                </div>}
              </section>
            )
          })}
        </div>
      </nav>

      <div className="w-full min-w-0 shrink-0 overflow-hidden border-t border-[#304039] px-3 py-3"><UserMenu collapsed={collapsed} /></div>
    </aside>
  )
}
