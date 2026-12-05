import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Ref } from 'react'

interface DatePickerProps {
  value?: string
  onChange: (event: { target: { value: string } }) => void
  min?: string
  max?: string
  className?: string
  'aria-label'?: string
  disabled?: boolean
  id?: string
  name?: string
  required?: boolean
  inputRef?: Ref<HTMLInputElement>
  onBlur?: () => void
}

const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

function parseDate(value?: string) {
  if (!value) return new Date()
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, (month || 1) - 1, day || 1)
}

function formatValue(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export default function DatePicker({ value = '', onChange, min, max, className, disabled = false, id, name, required, inputRef, onBlur, 'aria-label': ariaLabel }: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const [placement, setPlacement] = useState<'top' | 'bottom'>('bottom')
  const [position, setPosition] = useState({ top: 0, left: 0 })
  const [internalValue, setInternalValue] = useState(value)
  const [viewDate, setViewDate] = useState(() => parseDate(value))
  const rootRef = useRef<HTMLDivElement>(null)
  const calendarRef = useRef<HTMLDivElement>(null)
  const selectedValue = value || internalValue
  const selectedDate = selectedValue ? parseDate(selectedValue) : null

  useEffect(() => {
    function close(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node) && !calendarRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const days = useMemo(() => {
    const first = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1)
    const start = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1 - first.getDay())
    return Array.from({ length: 42 }, (_, index) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + index))
  }, [viewDate])

  function isDisabled(date: Date) {
    const current = formatValue(date)
    return (min && current < min) || (max && current > max)
  }

  function selectDate(date: Date) {
    if (isDisabled(date)) return
    const nextValue = formatValue(date)
    setInternalValue(nextValue)
    onChange({ target: { value: nextValue } })
    setOpen(false)
  }

  function toggleCalendar() {
    if (!open && rootRef.current) {
      const bounds = rootRef.current.getBoundingClientRect()
      const nextPlacement = window.innerHeight - bounds.bottom < 330 ? 'top' : 'bottom'
      setPlacement(nextPlacement)
      setPosition({
        top: nextPlacement === 'top' ? bounds.top - 6 : bounds.bottom + 6,
        left: Math.min(bounds.left, window.innerWidth - 288),
      })
    }
    setViewDate(parseDate(selectedValue))
    setOpen((current) => !current)
  }

  const displayValue = selectedDate
    ? selectedDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : 'dd - mm - yyyy'

  return <div ref={rootRef} className="relative">
    <input ref={inputRef} id={id} name={name} required={required} value={selectedValue} readOnly tabIndex={-1} aria-hidden="true" onBlur={onBlur} className="sr-only" />
    <button type="button" disabled={disabled} aria-label={ariaLabel} aria-expanded={open} onClick={toggleCalendar} className={cn('flex h-10 w-full items-center justify-between rounded-lg border border-[#cbd6cf] bg-card px-3 text-left text-sm text-foreground shadow-xs transition-colors hover:border-[#247b63] focus-visible:border-[#247b63] focus-visible:ring-2 focus-visible:ring-[#ed783e]/25 disabled:cursor-not-allowed disabled:opacity-50', !selectedValue && 'text-muted-foreground', className)}>
      <span>{displayValue}</span><CalendarDays className="size-4 text-[#ed783e]" />
    </button>
    {open && createPortal(<div ref={calendarRef} style={{ top: placement === 'top' ? undefined : position.top, bottom: placement === 'top' ? window.innerHeight - position.top : undefined, left: position.left }} className="fixed z-[100] w-[276px] rounded-xl border border-[#304039] bg-white p-3 text-[#17231e] shadow-[0_16px_36px_rgba(23,35,30,0.2)]">
      <div className="flex items-center justify-between rounded-lg bg-[#17231e] px-2 py-2 text-white"><button type="button" aria-label="Previous month" onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))} className="rounded-md p-1 hover:bg-white/10"><ChevronLeft className="size-4" /></button><p className="text-sm font-semibold">{viewDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p><button type="button" aria-label="Next month" onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))} className="rounded-md p-1 hover:bg-white/10"><ChevronRight className="size-4" /></button></div>
      <div className="mt-3 grid grid-cols-7 text-center text-[11px] font-semibold text-[#8c9e94]">{weekdays.map((day) => <span key={day}>{day}</span>)}</div>
      <div className="mt-2 grid grid-cols-7 gap-1">{days.map((day) => { const current = formatValue(day); const selected = current === selectedValue; const muted = day.getMonth() !== viewDate.getMonth(); return <button key={current} type="button" disabled={isDisabled(day)} onClick={() => selectDate(day)} className={cn('flex size-8 items-center justify-center rounded-md text-xs transition-colors hover:bg-[#e4f2ec] hover:text-[#247b63] disabled:cursor-not-allowed disabled:opacity-30', muted && 'text-[#aab8b0]', selected && 'bg-[#ed783e] font-semibold text-white hover:bg-[#d96530] hover:text-white')}>{day.getDate()}</button> })}</div>
      <div className="mt-3 flex items-center justify-between border-t border-[#dbe3de] pt-2"><button type="button" onClick={() => { setInternalValue(''); onChange({ target: { value: '' } }); setOpen(false) }} className="flex items-center gap-1 text-xs font-medium text-[#b74a20] hover:text-[#ed783e]"><X className="size-3.5" /> Clear</button><button type="button" onClick={() => selectDate(new Date())} className="text-xs font-medium text-[#247b63] hover:text-[#ed783e]">Today</button></div>
    </div>, document.body)}
  </div>
}
