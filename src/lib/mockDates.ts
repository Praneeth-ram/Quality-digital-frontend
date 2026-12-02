import { BUSINESS_CONFIG } from '@/config/business'

export const MOCK_NOW = new Date()

export function mockDate(
  daysOffset = 0,
  hour = 10,
  minute = 0,
): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: BUSINESS_CONFIG.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(MOCK_NOW)

  const year = Number(
    parts.find((part) => part.type === 'year')?.value,
  )

  const month = Number(
    parts.find((part) => part.type === 'month')?.value,
  )

  const day = Number(
    parts.find((part) => part.type === 'day')?.value,
  )

  return new Date(
    Date.UTC(
      year,
      month - 1,
      day + daysOffset,
      hour - 5,
      minute - 30,
    ),
  ).toISOString()
}

export function mockPastDate(
  daysOffset = 0,
  hour = 10,
  minute = 0,
): string {
  return new Date(
    Math.min(
      new Date(mockDate(daysOffset, hour, minute)).getTime(),
      MOCK_NOW.getTime(),
    ),
  ).toISOString()
}