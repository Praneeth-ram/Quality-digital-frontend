import type {
  InventoryCategory,
  InventoryUnit,
  StockTransactionType,
  StockStatus,
} from '@/types/inventorytypes'

export const INVENTORY_CATEGORIES = [
  'print_media',
  'ink',
  'board',
  'finishing_material',
  'consumable',
] as const

export const INVENTORY_UNITS = [
  'sqft',
  'roll',
  'litre',
  'sheet',
  'piece',
  'metre',
] as const

export const INVENTORY_CATEGORY_LABELS: Record<
  InventoryCategory,
  string
> = {
  print_media: 'Print media',
  ink: 'Printing ink',
  board: 'Boards',
  finishing_material: 'Finishing materials',
  consumable: 'Consumables',
}

export const INVENTORY_UNIT_LABELS: Record<
  InventoryUnit,
  string
> = {
  sqft: 'sq. ft.',
  roll: 'Roll',
  litre: 'Litre',
  sheet: 'Sheet',
  piece: 'Piece',
  metre: 'Metre',
}

export const STOCK_TRANSACTION_LABELS: Record<
  StockTransactionType,
  string
> = {
  stock_in: 'Stock inward',
  stock_out: 'Stock outward',
  adjustment: 'Stock adjustment',
}

export const STOCK_STATUS_LABELS: Record<
  StockStatus,
  string
> = {
  in_stock: 'In stock',
  low_stock: 'Low stock',
  out_of_stock: 'Out of stock',
}

export const STOCK_STATUS_STYLES: Record<
  StockStatus,
  string
> = {
  in_stock: 'bg-[#e4f2ec] text-[#267d68]',
  low_stock: 'bg-[#fff3db] text-[#b45309]',
  out_of_stock: 'bg-[#feecec] text-[#b91c1c]',
}

export const INVENTORY_IMPORT_COLUMNS = [
  'sku',
  'name',
  'category',
  'unit',
  'currentStock',
  'minimumStock',
] as const

export const MAX_IMPORT_ROWS = 1000

export const MAX_IMPORT_FILE_SIZE = 5 * 1024 * 1024