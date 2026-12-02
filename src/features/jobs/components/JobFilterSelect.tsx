import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface FilterOption {
  value: string
  label: string
}

interface JobFilterSelectProps {
  label: string
  value: string
  options: readonly FilterOption[]
  onChange: (value: string) => void
}

export default function JobFilterSelect({
  label,
  value,
  options,
  onChange,
}: JobFilterSelectProps) {
  return (
    <div className="min-w-0 space-y-2">
      <span className="text-xs font-medium text-muted-foreground">
        {label}
      </span>

      <Select value={value} onValueChange={onChange}>
        <SelectTrigger
          aria-label={label}
          className="w-full bg-card"
        >
          <SelectValue />
        </SelectTrigger>

        <SelectContent>
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}