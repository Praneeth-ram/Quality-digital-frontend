import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

interface JobFormSectionProps {
  step: number
  title: string
  description: string
  icon: LucideIcon
  children: ReactNode
}

export default function JobFormSection({
  step,
  title,
  description,
  icon: Icon,
  children,
}: JobFormSectionProps) {
  return (
    <section className="rounded-xl border bg-card shadow-sm">
      <div className="flex items-start gap-3 border-b p-5">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-[#b74a20]">
          <Icon className="size-5" />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold">
            {title}
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>

        <span className="rounded-md bg-muted px-2 py-1 font-mono text-xs text-muted-foreground">
          {String(step).padStart(2, '0')}
        </span>
      </div>

      <div className="space-y-5 p-5">
        {children}
      </div>
    </section>
  )
}