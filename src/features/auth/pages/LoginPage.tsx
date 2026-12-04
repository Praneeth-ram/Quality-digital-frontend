import { motion } from 'motion/react'

import {
  ClipboardList,
  Printer,
  Scissors,
  Truck,
  MapPin,
} from 'lucide-react'

import BrandLogo from '@/components/layout/BrandLogo'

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
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      {/* Left branding panel */}
      <section className="relative hidden min-h-dvh flex-col overflow-hidden bg-sidebar text-sidebar-foreground lg:flex">
        <div className="pointer-events-none absolute inset-0 opacity-[0.035]">
          <div
            className="h-full w-full"
            style={{
              backgroundImage:
                'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          />
        </div>

        <div className="relative z-10 flex flex-1 flex-col justify-between p-8 xl:p-12 2xl:p-16">
          {/* Brand */}
          <header>
            <BrandLogo />

            <div className="mt-5 h-px w-full bg-sidebar-border" />
          </header>

          {/* Main brand content */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="my-8 space-y-6"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="h-1 w-6 rounded-full bg-primary" />

                <p className="text-[11px] font-semibold tracking-[0.2em] text-primary uppercase">
                  The digital production floor
                </p>
              </div>

              <h2 className="max-w-xl font-heading text-5xl leading-[1.08] font-bold tracking-tight xl:text-6xl 2xl:text-7xl">
                From order
                <br />
                to{' '}
                <span className="text-primary">
                  delivery.
                </span>
              </h2>

              <p className="max-w-md text-sm leading-relaxed text-sidebar-foreground/65 xl:text-base">
                One workspace for every print job, every
                machine and every customer.
              </p>
            </div>

            {/* Custom machine illustration */}
            {/* Production workflow */}
            <div className="grid grid-cols-4 gap-3">
              {workflow.map((step, index) => {
                const Icon = step.icon

                return (
                  <div
                    key={step.number}
                    className="space-y-3"
                  >
                    <div
                      className={`h-0.5 rounded-full ${
                        index === 0
                          ? 'bg-primary'
                          : 'bg-sidebar-foreground/15'
                      }`}
                    />

                    <div className="flex items-center gap-2">
                      <Icon
                        className={`size-4 shrink-0 ${
                          index === 0
                            ? 'text-primary'
                            : 'text-sidebar-foreground/60'
                        }`}
                      />

                      <span className="text-[10px] font-medium text-sidebar-foreground/45">
                        {step.number}
                      </span>
                    </div>

                    <p className="text-xs font-medium text-sidebar-foreground/80">
                      {step.label}
                    </p>
                  </div>
                )
              })}
            </div>
          </motion.div>

          {/* Brand footer */}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-sidebar-border pt-5 text-xs text-sidebar-foreground/50">
            <div className="flex items-center gap-2">
              <MapPin className="size-3.5 text-primary" />
              Quality Digital Signs · Triplicane
            </div>

            <span>PrintFlow v1.0</span>
          </footer>
        </div>
      </section>

      {/* Right authentication panel */}
      <section className="relative flex min-h-dvh flex-col bg-[#f7f7f2]">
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
            className="relative w-full max-w-[420px] overflow-hidden rounded-xl border border-[#dbe3de] bg-card p-6 shadow-[0_18px_50px_rgba(24,33,31,0.08)] sm:p-8"
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-primary" />
            <LoginForm />
          </motion.div>
        </div>

        {/* Authentication footer */}
        <footer className="px-6 py-5 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Quality Digital Signs.
          All rights reserved.
        </footer>
      </section>
    </div>
  )
}
