import {
  BUSINESS_CONFIG,
} from '@/config/business'

export function formatCurrency(
  amount: number,
): string {
  return new Intl.NumberFormat(
    BUSINESS_CONFIG.locale,
    {
      style: 'currency',
      currency: BUSINESS_CONFIG.currency,
      maximumFractionDigits: 2,
    },
  ).format(amount)
}

export function formatDate(
  value: string,
): string {
  return new Intl.DateTimeFormat(
    BUSINESS_CONFIG.locale,
    {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: BUSINESS_CONFIG.timezone,
    },
  ).format(new Date(value))
}

export function formatDateTime(
  value: string,
): string {
  return new Intl.DateTimeFormat(
    BUSINESS_CONFIG.locale,
    {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: BUSINESS_CONFIG.timezone,
    },
  ).format(new Date(value))
}

export function formatNumber(
  value: number,
): string {
  return new Intl.NumberFormat(
    BUSINESS_CONFIG.locale,
  ).format(value)
}