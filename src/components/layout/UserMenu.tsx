import { useState } from 'react'
import {
  LogOut,
  ChevronsUpDown,
  ShieldAlert,
  Settings,
} from 'lucide-react'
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
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface UserMenuProps {
  collapsed?: boolean
}

export default function UserMenu({
  collapsed = false,
}: UserMenuProps) {
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false)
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
    setShowLogoutConfirmation(false)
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
        className="w-64 border-sidebar-border bg-card p-1.5 shadow-[0_14px_35px_rgba(24,33,31,0.14)]"
      >
        <DropdownMenuLabel className="rounded-lg bg-[#e4f2ec]/55 px-3 py-2.5">
          <div className="flex items-center gap-3">
            <Avatar className="size-9">
              <AvatarFallback className="bg-[#267d68] text-sm text-white">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 space-y-0.5">
              <p className="truncate font-semibold text-foreground">
                {user.name}
              </p>

              <p className="truncate text-xs font-normal text-muted-foreground">
                {roleLabels[user.role]}
              </p>
            </div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onSelect={() => navigate('/settings')}
          className="h-10 rounded-lg px-3"
        >
          <Settings className="size-4" />
          Account Settings
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onSelect={(event) => {
            event.preventDefault()
            setShowLogoutConfirmation(true)
          }}
          className="h-10 rounded-lg px-3 text-red-400 focus:bg-red-500/10 focus:text-red-300"
        >
          <LogOut className="size-4" />
          <span className="font-medium">Sign out of workspace</span>
        </DropdownMenuItem>
      </DropdownMenuContent>

      <Dialog
        open={showLogoutConfirmation}
        onOpenChange={setShowLogoutConfirmation}
      >
        <DialogContent className="max-w-[380px] border-[#dbe3de] bg-card p-6 shadow-[0_18px_50px_rgba(24,33,31,0.16)]">
          <DialogHeader className="items-center text-center sm:text-center">
            <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-[#e96532]/10 text-[#e96532]">
              <ShieldAlert className="size-6" />
            </div>

            <DialogTitle>Sign out of your workspace?</DialogTitle>
            <DialogDescription>
              You will need to sign in again to access your production workspace.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-2 grid grid-cols-2 gap-3 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowLogoutConfirmation(false)}
              className="h-11 border-[#cfe2d8]"
            >
              Cancel
            </Button>

            <Button
              type="button"
              onClick={handleLogout}
              className="h-11 bg-[#e96532] text-white hover:bg-[#c95125] focus-visible:ring-[#e96532]/30"
            >
              Sign out
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DropdownMenu>
  )
}
