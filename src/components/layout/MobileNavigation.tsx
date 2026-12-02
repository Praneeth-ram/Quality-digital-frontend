import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet'

import Sidebar from '@/components/layout/Sidebar'
import { useUIStore } from '@/stores/uiStore'

export default function MobileNavigation() {
  const open = useUIStore(
    (state) => state.mobileSidebarOpen,
  )

  const setOpen = useUIStore(
    (state) => state.setMobileSidebarOpen,
  )

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        side="left"
        className="w-[280px] max-w-[85vw] gap-0 border-0 bg-sidebar p-0 text-sidebar-foreground"
      >
        <SheetTitle className="sr-only">
          Main navigation
        </SheetTitle>

        <SheetDescription className="sr-only">
          Navigate between Quality Digital workspaces.
        </SheetDescription>

        <Sidebar mobile />
      </SheetContent>
    </Sheet>
  )
}