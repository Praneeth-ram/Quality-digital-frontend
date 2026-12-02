import { LogOut, ChevronsUpDown } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import {
  Avatar,
  AvatarFallback,
} from '@/components/ui/avatar'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'
import { roleLabels } from '@/config/navigation'
import { cn } from '@/lib/utils'

interface UserMenuProps {
  collapsed?: boolean
}

export default function UserMenu({
  collapsed = false,
}: UserMenuProps) {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)

  const setMobileSidebarOpen = useUIStore(
    (state) => state.setMobileSidebarOpen,
  )

  const navigate = useNavigate()

  if (!user) {
    return null
  }

  const initials = user.name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  function handleLogout() {
    setMobileSidebarOpen(false)
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Open user menu"
          className={cn(
            'flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors',
            'hover:bg-sidebar-accent',
            collapsed && 'justify-center',
          )}
        >
          <Avatar className="size-9">
            <AvatarFallback className="bg-sidebar-accent text-sidebar-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>

          {!collapsed && (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {user.name}
                </p>

                <p className="text-xs opacity-60">
                  {roleLabels[user.role]}
                </p>
              </div>

              <ChevronsUpDown className="size-4 shrink-0 opacity-50" />
            </>
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        side="top"
        align="end"
        sideOffset={8}
        className="w-60"
      >
        <DropdownMenuLabel>
          <div className="space-y-1">
            <p className="font-medium">{user.name}</p>

            <p className="truncate text-xs font-normal text-muted-foreground">
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onSelect={handleLogout}
          className="text-destructive focus:text-destructive"
        >
          <LogOut className="size-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}