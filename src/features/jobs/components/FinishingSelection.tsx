import {
  Layers3,
  Scissors,
  SquareStack,
  CircleDot,
  Wrench,
  Check,
} from 'lucide-react'

import { cn } from '@/lib/utils'

import type {
  FinishingOption,
  FinishingType,
} from '@/types/producttypes'

const finishingIcons = {
  lamination: Layers3,
  cutting: Scissors,
  board_mounting: SquareStack,
  eyelets: CircleDot,
  other: Wrench,
}

const finishingLabels: Record<FinishingType, string> = {
  lamination: 'Lamination',
  cutting: 'Cutting',
  board_mounting: 'Board mounting',
  eyelets: 'Eyelets',
  other: 'Other finishing',
}

interface FinishingSelectionProps {
  options: readonly FinishingOption[]
  selectedIds: string[]
  onChange: (ids: string[]) => void
}

export default function FinishingSelection({
  options,
  selectedIds,
  onChange,
}: FinishingSelectionProps) {
  function toggleOption(option: FinishingOption) {
    if (selectedIds.includes(option.id)) {
      onChange(
        selectedIds.filter((id) => id !== option.id),
      )

      return
    }

    const mutuallyExclusive =
      option.type === 'lamination' ||
      option.type === 'board_mounting'

    const nextIds = mutuallyExclusive
      ? selectedIds.filter((id) => {
          const existing = options.find(
            (item) => item.id === id,
          )

          return existing?.type !== option.type
        })
      : selectedIds

    onChange([...nextIds, option.id])
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          Select the finishing operations required.
        </p>

        <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium">
          {selectedIds.length} selected
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {options.map((option) => {
          const selected = selectedIds.includes(option.id)

          const Icon = finishingIcons[option.type]

          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              onClick={() => toggleOption(option)}
              className={cn(
                'flex items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:border-primary/50',
                selected && 'border-primary bg-accent/30',
              )}
            >
              <span
                className={cn(
                  'flex size-5 shrink-0 items-center justify-center rounded border-2 border-foreground/40 bg-background shadow-sm',
                  selected && 'border-primary bg-primary text-primary-foreground',
                )}
              >
                {selected && <Check className="size-3" />}
              </span>

              <div
                className={cn(
                  'flex size-9 shrink-0 items-center justify-center rounded-md bg-muted',
                  selected && 'bg-accent text-[#b74a20]',
                )}
              >
                <Icon className="size-4" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold">
                  {option.name}
                </p>

                <p className="mt-1 text-[11px] text-muted-foreground">
                  {finishingLabels[option.type]}
                </p>
              </div>

            </button>
          )
        })}
      </div>

      {selectedIds.length === 0 ? (
        <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
          No additional finishing selected.
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onChange([])}
          className="text-xs font-medium text-[#b74a20] hover:underline"
        >
          Clear finishing selections
        </button>
      )}
    </div>
  )
}
