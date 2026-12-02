export type InventoryCategory =
  | 'print_media'
  | 'ink'
  | 'board'
  | 'finishing_material'
  | 'consumable'

export type InventoryUnit =
  | 'sqft'
  | 'roll'
  | 'litre'
  | 'sheet'
  | 'piece'
  | 'metre'

export interface InventoryItem {
  id: string
  sku: string
  name: string
  category: InventoryCategory
  unit: InventoryUnit
  currentStock: number
  minimumStock: number
  isActive: boolean
  updatedAt: string
}

export type StockTransactionType =
  | 'stock_in'
  | 'stock_out'
  | 'adjustment'

export interface StockTransaction {
  id: string
  inventoryItemId: string
  type: StockTransactionType
  quantity: number
  previousStock: number
  newStock: number
  jobId?: string
  reference?: string
  notes?: string
  performedBy: string
  createdAt: string
}

export interface CreateInventoryInput {
  sku: string
  name: string
  category: InventoryCategory
  unit: InventoryUnit
  currentStock: number
  minimumStock: number
}

export type UpdateInventoryInput = Partial<
  Omit<CreateInventoryInput, 'currentStock'>
>

export interface StockMovementInput {
  inventoryItemId: string
  type: StockTransactionType
  quantity: number
  jobId?: string
  reference?: string
  notes?: string
}

export type StockStatus =
  | 'in_stock'
  | 'low_stock'
  | 'out_of_stock'