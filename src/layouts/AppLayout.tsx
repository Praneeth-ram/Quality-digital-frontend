import { Outlet } from 'react-router-dom'

import { TooltipProvider } from '@/components/ui/tooltip'

import Sidebar from '@/components/layout/Sidebar'
import Header from '@/components/layout/Header'
import MobileNavigation from '@/components/layout/MobileNavigation'

export default function AppLayout() {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex h-dvh overflow-hidden bg-background">
        <div className="hidden h-full shrink-0 lg:block">
          <Sidebar />
        </div>

        <MobileNavigation />

        <div className="flex min-w-0 flex-1 flex-col">
          <Header />

          <main
            id="main-content"
            className="min-h-0 flex-1 overflow-y-auto"
          >
            <div className="mx-auto w-full max-w-[1800px] p-4 md:p-6 xl:p-8">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </TooltipProvider>
  )
}