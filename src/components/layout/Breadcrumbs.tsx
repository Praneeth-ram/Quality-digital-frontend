import { ChevronRight } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

import { navigationGroups } from '@/config/navigation'

export default function Breadcrumbs() {
  const { pathname } = useLocation()

  const group = navigationGroups.find((item) =>
    item.items.some((link) => link.path === pathname),
  )

  const currentPage = group?.items.find(
    (item) => item.path === pathname,
  )

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex min-w-0 items-center gap-2 text-sm"
    >
      <Link
        to="/dashboard"
        className="hidden text-muted-foreground transition-colors hover:text-foreground sm:block"
      >
        Workspace
      </Link>

      <ChevronRight className="hidden size-3.5 shrink-0 text-muted-foreground sm:block" />

      {group && group.label !== 'Workspace' && (
        <>
          <span className="hidden text-muted-foreground md:block">
            {group.label}
          </span>

          <ChevronRight className="hidden size-3.5 shrink-0 text-muted-foreground md:block" />
        </>
      )}

      <span
        aria-current="page"
        className="truncate font-medium text-foreground"
      >
        {currentPage?.label ?? 'Overview'}
      </span>
    </nav>
  )
}