import { motion } from 'motion/react'

import {
  ClipboardList,
  Printer,
  Scissors,
  Truck,
  MapPin,
  ArrowRight,
} from 'lucide-react'

import BrandLogo from '@/components/layout/BrandLogo'
import loginBackground from '@/img/login_pic.png'

import LoginForm from '@/features/auth/components/LoginForm'

const workflow = [
  {
    number: '01',
    label: 'Job intake',
    icon: ClipboardList,
  },
  {
    number: '02',
    label: 'Production',
    icon: Printer,
  },
  {
    number: '03',
    label: 'Finishing',
    icon: Scissors,
  },
  {
    number: '04',
    label: 'Delivery',
    icon: Truck,
  },
]

export default function LoginPage() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.16fr_1fr]">
      {/* Left branding panel */}
      <section
        className="relative isolate hidden min-h-dvh flex-col overflow-hidden bg-[#082c24] text-sidebar-foreground lg:flex"
      >
        <div className="pointer-events-none absolute inset-0 z-[-3] bg-cover bg-[right_top] bg-no-repeat brightness-[0.72] saturate-[0.7]" style={{ backgroundImage: `url(${loginBackground})` }} />
        <div className="pointer-events-none absolute inset-0 z-[-2] bg-[linear-gradient(to_top,#082c24_8%,rgba(8,44,36,.96)_21%,rgba(8,44,36,.4)_52%,transparent_78%),linear-gradient(to_right,rgba(5,34,27,.94),rgba(5,34,27,.7)_42%,rgba(5,34,27,.18))]" />
        <svg viewBox="0 0 900 300" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute right-0 bottom-0 z-[-1] h-[30%] w-[62%]">
          <path d="M 420 300 C 530 250, 640 220, 725 155 C 795 105, 845 50, 900 0 L 900 300 Z" fill="#F36A25" />
          <path d="M 420 300 C 570 225, 740 190, 900 150 L 900 300 Z" fill="#392F25" />
        </svg>

        <div className="relative z-10 flex flex-1 flex-col p-8 xl:p-12 2xl:p-20">
          {/* Brand */}
          <header>
            <BrandLogo className="scale-150 origin-left" />
          </header>

          {/* Main brand content */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mt-[clamp(5rem,14vh,9rem)] space-y-8"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="h-1 w-6 rounded-full bg-primary" />

              <p className="text-sm font-semibold tracking-[0.14em] text-primary uppercase">
                  The digital production floor
                </p>
              </div>

              <h2 className="max-w-xl font-heading text-5xl leading-[1.04] font-bold tracking-tight xl:text-6xl 2xl:text-[76px]">
                From order
                <br />
                to{' '}
                <span className="text-primary">
                  delivery.
                </span>
              </h2>

              <p className="max-w-md text-base leading-relaxed text-sidebar-foreground/80 xl:text-lg">
                Manage print jobs, production, machines and deliveries in one workspace.
              </p>
            </div>

            {/* Custom machine illustration */}
            {/* Production workflow */}
            <div className="relative z-10 flex flex-wrap items-center gap-2 xl:gap-3">
              {workflow.map((step, index) => {
                const Icon = step.icon

                return (
                  <div className="flex items-center gap-2" key={step.number}>
                    <div
                    key={step.number}
                    className="flex h-[106px] min-w-[118px] flex-col items-center justify-center gap-3 rounded-2xl border border-sidebar-foreground/20 bg-sidebar-foreground/10 px-4 text-center"
                  >
                      <Icon
                        className="size-9 shrink-0 text-sidebar-foreground/90"
                      />
                    <p className="text-base font-medium text-white">
                      {step.label}
                    </p>
                  </div>
                    {index < workflow.length - 1 && <ArrowRight className="size-5 shrink-0 text-white" />}
                  </div>
                )
              })}
            </div>
          </motion.div>

          {/* Brand footer */}
          <footer className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5 text-sm text-sidebar-foreground/75">
            <div className="flex items-center gap-2">
              <MapPin className="size-3.5 text-primary" />
              Quality Digital Signs · Triplicane
            </div>

            <span>PrintFlow v1.0</span>
          </footer>
        </div>
      </section>

      {/* Right authentication panel */}
      <section className="relative flex min-h-dvh flex-col bg-[#f5f7f6]">
        {/* Mobile branding */}
        <header className="border-b border-[#dbe3de] bg-card px-6 py-5 lg:hidden">
          <BrandLogo />
        </header>

        {/* Authentication content */}
        <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-12 xl:px-20">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.35,
              delay: 0.1,
            }}
            className="relative w-full max-w-[516px] overflow-hidden rounded-2xl border border-[#dbe3de] bg-card p-7 shadow-[0_18px_50px_rgba(24,33,31,0.08)] sm:p-9"
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-primary" />
            <LoginForm />
          </motion.div>
        </div>

        {/* Authentication footer */}
        <footer className="px-6 py-5 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Quality Digital Signs.
          All rights reserved.
        </footer>
      </section>
    </div>
  )
}
