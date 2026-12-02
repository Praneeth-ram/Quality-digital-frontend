import { useEffect, useMemo, useState } from 'react'

import { useAuthStore } from '@/stores/authStore'
import { useInventoryStore } from '@/stores/inventoryStore'

import {
  getInventoryMetrics,
  getStockStatus,
} from '../utils/inventoryMetrics'

import type {
  InventoryCategory,
  StockStatus,
} from '@/types/inventorytypes'

export type InventoryFilter =
  | 'all'
  | StockStatus

export function useInventory() {
  const user = useAuthStore((state) => state.user)

  const authenticated = useAuthStore(
    (state) => state.isAuthenticated,
  )

  const items = useInventoryStore(
    (state) => state.items,
  )

  const transactions = useInventoryStore(
    (state) => state.transactions,
  )

  const [now, setNow] = useState(() => new Date())

  const [search, setSearch] = useState('')

  const [status, setStatus] =
    useState<InventoryFilter>('all')

  const [category, setCategory] =
    useState<InventoryCategory | 'all'>('all')

  const [page, setPage] = useState(1)

  const pageSize = 10

  const [selectedItemId, setSelectedItemId] =
    useState<string | null>(null)

  useEffect(() => {
    const timer = window.setInterval(
      () => setNow(new Date()),
      60_000,
    )

    return () => window.clearInterval(timer)
  }, [])

  const canManage =
    authenticated &&
    user?.isActive === true &&
    user.role === 'super_admin'

  const visibleItems = useMemo(
    () => canManage
      ? items.filter((item) => item.isActive)
      : [],
    [items, canManage],
  )

  const visibleTransactions = useMemo(
    () => canManage ? transactions : [],
    [transactions, canManage],
  )

  const metrics = useMemo(
    () => getInventoryMetrics(
      visibleItems,
      visibleTransactions,
      now,
    ),
    [visibleItems, visibleTransactions, now],
  )

  const filteredItems = useMemo(() => {
    const words = search
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)

    return visibleItems
      .filter((item) => {
        const text = [
          item.sku,
          item.name,
          item.category,
          item.unit,
        ].join(' ').toLowerCase()

        return (
          words.every((word) => text.includes(word)) &&
          (
            status === 'all' ||
            getStockStatus(item) === status
          ) &&
          (
            category === 'all' ||
            item.category === category
          )
        )
      })
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [visibleItems, search, status, category])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredItems.length / pageSize),
  )

  const currentPage = Math.min(page, totalPages)

  const selectedItem = visibleItems.find(
    (item) => item.id === selectedItemId,
  ) ?? null

  return {
    user,
    canManage,
    items: visibleItems,
    transactions: visibleTransactions,
    metrics,

    search,
    status,
    category,

    setSearch: (value: string) => {
      setSearch(value)
      setPage(1)
    },

    setStatus: (value: InventoryFilter) => {
      setStatus(value)
      setPage(1)
    },

    setCategory: (value: InventoryCategory | 'all') => {
      setCategory(value)
      setPage(1)
    },

    resetFilters: () => {
      setSearch('')
      setStatus('all')
      setCategory('all')
      setPage(1)
    },

    filteredItems,

    paginatedItems: filteredItems.slice(
      (currentPage - 1) * pageSize,
      currentPage * pageSize,
    ),

    page: currentPage,
    pageSize,
    totalPages,
    setPage,

    selectedItem,
    setSelectedItemId,
  }
}