import * as React from "react"
import { cn } from "cn"
import DatePicker from "./date-picker"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(function Input({ className, type, onChange, onBlur, ...props }, ref) {
  if (type === 'date') {
    return <DatePicker
      {...props}
      id={props.id}
      name={props.name}
      value={typeof props.value === 'string' ? props.value : ''}
      min={props.min}
      max={props.max}
      disabled={props.disabled}
      required={props.required}
      aria-label={props['aria-label']}
      className={className}
      inputRef={ref}
      onBlur={() => onBlur?.({} as React.FocusEvent<HTMLInputElement>)}
      onChange={(event) => onChange?.(event as React.ChangeEvent<HTMLInputElement>)}
    />
  }

  return (
    <input
      ref={ref}
      type={type}
      data-slot="input"
      className={cn(
        "h-8 w-full min-w-0 rounded-lg border border-foreground/25 bg-background px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      onChange={onChange}
      onBlur={onBlur}
      {...props}
    />
  )
})

Input.displayName = 'Input'

export { Input }
