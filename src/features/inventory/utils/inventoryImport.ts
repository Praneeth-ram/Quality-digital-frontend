import Papa from 'papaparse'

import {
  INVENTORY_IMPORT_COLUMNS,
  MAX_IMPORT_FILE_SIZE,
  MAX_IMPORT_ROWS,
} from '../config/inventory'

import {
  inventoryItemSchema,
} from '../schemas/inventory.schema'

import type {
  InventoryItem,
  CreateInventoryInput,
} from '@/types/inventorytypes'

export interface InventoryImportRow {
  rowNumber: number
  sku: string
  name: string
  data: CreateInventoryInput | null
  errors: string[]
}

function parseNumber(value: unknown): number {
  if (typeof value === 'number') {
    return value
  }

  if (
    typeof value !== 'string' ||
    !/^\d+(\.\d+)?$/.test(value.trim())
  ) {
    return Number.NaN
  }

  return Number(value.trim())
}

function validateHeaders(headers: string[]) {
  const missing = INVENTORY_IMPORT_COLUMNS.filter(
    (column) => !headers.includes(column),
  )

  if (missing.length > 0) {
    throw new Error(
      `Missing columns: ${missing.join(', ')}`,
    )
  }

  if (new Set(headers).size !== headers.length) {
    throw new Error('Duplicate column names found.')
  }
}

async function readCsv(file: File) {
  const text = await file.text()

  const result = Papa.parse<string[]>(text, {
    skipEmptyLines: 'greedy',
  })

  if (result.errors.length > 0) {
    throw new Error(result.errors[0].message)
  }

  return result.data
}

async function readExcel(file: File) {
  const { Workbook } = await import('exceljs')

  const workbook = new Workbook()

  await workbook.xlsx.load(
    await file.arrayBuffer(),
  )

  const worksheet = workbook.worksheets[0]

  if (!worksheet) {
    throw new Error('Workbook contains no worksheets.')
  }

  if (
    worksheet.rowCount > MAX_IMPORT_ROWS + 1 ||
    worksheet.columnCount > 30
  ) {
    throw new Error('Worksheet exceeds import limits.')
  }

  const rows: unknown[][] = []

  worksheet.eachRow(
    { includeEmpty: false },
    (row) => {
      const values: unknown[] = []

      for (
        let index = 1;
        index <= worksheet.columnCount;
        index++
      ) {
        const value = row.getCell(index).value

        if (
          value !== null &&
          typeof value === 'object'
        ) {
          throw new Error(
            'Only plain text and numeric cells are supported.',
          )
        }

        values.push(value ?? '')
      }

      rows.push(values)
    },
  )

  return rows
}

export async function parseInventoryImport(
  file: File,
  existingItems: readonly InventoryItem[],
): Promise<InventoryImportRow[]> {
  if (file.size > MAX_IMPORT_FILE_SIZE) {
    throw new Error('Maximum file size is 5 MB.')
  }

  const extension = file.name
    .split('.')
    .pop()
    ?.toLowerCase()

  let rows: unknown[][]

  if (extension === 'csv') {
    rows = await readCsv(file)
  } else if (extension === 'xlsx') {
    rows = await readExcel(file)
  } else {
    throw new Error(
      'Only CSV and XLSX files are supported.',
    )
  }

  if (rows.length < 2) {
    throw new Error('No inventory records found.')
  }

  if (rows.length - 1 > MAX_IMPORT_ROWS) {
    throw new Error(
      `Maximum ${MAX_IMPORT_ROWS} rows per import.`,
    )
  }

  const headers = rows[0].map(
    (value) =>
      String(value ?? '')
        .replace(/^\uFEFF/, '')
        .trim(),
  )

  validateHeaders(headers)

  const existingSkus = new Set(
    existingItems.map(
      (item) => item.sku.trim().toUpperCase(),
    ),
  )

  const seenSkus = new Set<string>()

  return rows.slice(1).map((row, index) => {
    const record = Object.fromEntries(
      headers.map((header, columnIndex) => [
        header,
        row[columnIndex],
      ]),
    )

    const sku = String(record.sku ?? '')
      .trim()
      .toUpperCase()

    const name = String(record.name ?? '').trim()

    const parsed = inventoryItemSchema.safeParse({
      sku,
      name,

      category: String(
        record.category ?? '',
      ).trim().toLowerCase(),

      unit: String(
        record.unit ?? '',
      ).trim().toLowerCase(),

      currentStock: parseNumber(record.currentStock),
      minimumStock: parseNumber(record.minimumStock),
    })

    const errors: string[] = []

    if (!parsed.success) {
      errors.push(
        ...parsed.error.issues.map(
          (issue) =>
            `${issue.path.join('.')}: ${issue.message}`,
        ),
      )
    }

    if (existingSkus.has(sku)) {
      errors.push('SKU already exists in inventory.')
    }

    if (sku && seenSkus.has(sku)) {
      errors.push('Duplicate SKU in uploaded file.')
    }

    if (sku) {
      seenSkus.add(sku)
    }

    return {
      rowNumber: index + 2,
      sku,
      name,

      data:
        parsed.success && errors.length === 0
          ? parsed.data
          : null,

      errors,
    }
  })
}

export function downloadInventoryTemplate() {
  const csv = Papa.unparse([
    [...INVENTORY_IMPORT_COLUMNS],
    [
      'MAT-NEW-001',
      'Example Flex Media',
      'print_media',
      'sqft',
      100,
      20,
    ],
  ])

  const blob = new Blob([csv], {
    type: 'text/csv;charset=utf-8;',
  })

  const url = URL.createObjectURL(blob)

  const anchor = document.createElement('a')

  anchor.href = url
  anchor.download = 'inventory-import-template.csv'

  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()

  window.setTimeout(
    () => URL.revokeObjectURL(url),
    1000,
  )
}