import { BUSINESS_CONFIG } from '@/config/business'

export function getBusinessDateKey(
  value: string | Date = new Date(),
): string {
  const date = new Date(value)

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: BUSINESS_CONFIG.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)

  const year = parts.find(
    (part) => part.type === 'year',
  )?.value

  const month = parts.find(
    (part) => part.type === 'month',
  )?.value

  const day = parts.find(
    (part) => part.type === 'day',
  )?.value

  return `${year}-${month}-${day}`
}

export function isToday(
  value: string | Date,
  now = new Date(),
): boolean {
  return (
    getBusinessDateKey(value) ===
    getBusinessDateKey(now)
  )
}

export function isPastBusinessDate(
  value: string | Date,
  now = new Date(),
): boolean {
  return (
    getBusinessDateKey(value) <
    getBusinessDateKey(now)
  )
}

export function isCurrentMonth(
  value: string | Date,
  now = new Date(),
): boolean {
  return (
    getBusinessDateKey(value).slice(0, 7) ===
    getBusinessDateKey(now).slice(0, 7)
  )
}

export function isValidDate(
  value: string,
): boolean {
  return Number.isFinite(
    new Date(value).getTime(),
  )
}