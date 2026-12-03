import { useRef, useState } from 'react'

import {
  Upload,
  Download,
  FileSpreadsheet,
  CircleCheck,
  TriangleAlert,
} from 'lucide-react'

import { toast } from 'sonner'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import { useInventoryStore } from '@/stores/inventoryStore'

import {
  parseInventoryImport,
  downloadInventoryTemplate,
  type InventoryImportRow,
} from '../utils/inventoryImport'

import {
  INVENTORY_CATEGORIES,
  INVENTORY_UNITS,
} from '../config/inventory'

import type {
  CreateInventoryInput,
} from '@/types/inventorytypes'

export default function InventoryImportDialog({
  onClose,
}: {
  onClose: () => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)

  const importItems = useInventoryStore(
    (state) => state.importItems,
  )

  const [fileName, setFileName] = useState('')

  const [rows, setRows] =
    useState<InventoryImportRow[]>([])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const validRows = rows.filter(
    (row) => row.data !== null,
  )

  const invalidRows = rows.filter(
    (row) => row.errors.length > 0,
  )

  async function handleFile(file?: File) {
    if (!file || loading) return

    setLoading(true)
    setError('')
    setRows([])
    setFileName(file.name)

    try {
      const result = await parseInventoryImport(
        file,
        useInventoryStore.getState().items,
      )

      setRows(result)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to read the uploaded file.',
      )
    } finally {
      setLoading(false)
    }
  }

  function confirmImport() {
    if (
      loading ||
      rows.length === 0 ||
      invalidRows.length > 0
    ) {
      return
    }

    setLoading(true)
    setError('')

    try {
      const inputs = validRows
        .map((row) => row.data)
        .filter(
          (data): data is CreateInventoryInput =>
            data !== null,
        )

      const count = importItems(inputs)

      toast.success(`${count} materials imported`)

      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Inventory import failed.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !loading) onClose()
      }}
    >
      <DialogContent className="overflow-visible p-0 sm:max-w-[850px]">
        <DialogHeader className="border-b bg-card px-6 py-5 pr-12">
          <div className="mb-1 flex size-10 items-center justify-center rounded-lg bg-[#e4f2ec] text-[#267d68]">
            <FileSpreadsheet className="size-6" />
          </div>

          <DialogTitle>Bulk inventory import</DialogTitle>

          <DialogDescription>
            Upload material records using CSV or Excel.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 p-6">
          <section className="rounded-xl border bg-muted/20 p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-semibold">
                  Inventory import template
                </h3>

                <p className="mt-1 text-xs text-muted-foreground">
                  Use the required column names and supported values.
                </p>
              </div>

              <Button
                variant="outline"
                onClick={downloadInventoryTemplate}
              >
                <Download className="size-4" />
                Download template
              </Button>
            </div>

            <div className="mt-4 grid gap-2 border-t pt-3 text-xs text-muted-foreground sm:grid-cols-2">
              <p className="break-all font-mono sm:col-span-2">
                sku, name, category, unit, currentStock, minimumStock
              </p>

              <p className="leading-relaxed">
                Categories: {INVENTORY_CATEGORIES.join(', ')}
              </p>

              <p className="leading-relaxed">
                Units: {INVENTORY_UNITS.join(', ')}
              </p>

              <p className="leading-relaxed">
                Maximum 1,000 records and 5 MB per file.
              </p>

              <p className="leading-relaxed sm:col-span-2">
                Imports create new materials only. Existing SKUs are rejected.
              </p>
            </div>
          </section>

          <Input
            ref={inputRef}
            type="file"
            accept=".csv,.xlsx"
            className="hidden"
            disabled={loading}
            onChange={(event) => {
              void handleFile(event.target.files?.[0])

              event.target.value = ''
            }}
          />

          <button
            type="button"
            disabled={loading}
            onClick={() => inputRef.current?.click()}
            className="flex w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-10 text-center transition-colors hover:border-primary hover:bg-primary/5 disabled:opacity-50"
          >
            <Upload className="size-8 text-primary" />

            <div>
              <p className="text-sm font-semibold">
                {loading
                  ? 'Processing file...'
                  : fileName || 'Choose inventory file'}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                CSV or XLSX
              </p>
            </div>
          </button>

          {rows.length > 0 && (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border bg-card p-4">
                  <p className="text-xs text-muted-foreground">
                    Total rows
                  </p>

                  <p className="mt-1 text-2xl font-bold">
                    {rows.length}
                  </p>
                </div>

                <div className="rounded-lg border border-[#cfe2d8] bg-[#e4f2ec] p-4 text-[#267d68]">
                  <p className="text-xs">Valid rows</p>

                  <p className="mt-1 text-2xl font-bold">
                    {validRows.length}
                  </p>
                </div>

                <div className="rounded-lg border border-[#f1caca] bg-[#feecec] p-4 text-[#b91c1c]">
                  <p className="text-xs">Invalid rows</p>

                  <p className="mt-1 text-2xl font-bold">
                    {invalidRows.length}
                  </p>
                </div>
              </div>

              <div className="max-h-[300px] overflow-auto rounded-lg border bg-card">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead>Row</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>Material</TableHead>
                      <TableHead>Validation</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {rows.map((row) => (
                      <TableRow key={row.rowNumber}>
                        <TableCell>
                          {row.rowNumber}
                        </TableCell>

                        <TableCell className="font-mono text-xs">
                          {row.sku || '—'}
                        </TableCell>

                        <TableCell className="text-xs">
                          {row.name || '—'}
                        </TableCell>

                        <TableCell className="min-w-[180px] whitespace-normal">
                          {row.errors.length === 0 ? (
                            <span className="flex items-center gap-1.5 text-xs text-[#267d68]">
                              <CircleCheck className="size-4" />
                              Valid
                            </span>
                          ) : (
                            <div className="space-y-1 text-xs text-[#b91c1c]">
                              {row.errors.map((message, index) => (
                                <p key={index}>
                                  {message}
                                </p>
                              ))}
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {invalidRows.length > 0 && (
                <div className="flex items-start gap-2 rounded-lg bg-[#fff3db] p-3 text-xs text-[#b45309]">
                  <TriangleAlert className="size-4 shrink-0" />

                  Correct all invalid rows and upload the file again. No records have been imported.
                </div>
              )}
            </>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-[#feecec] p-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}
        </div>

        <DialogFooter className="border-t px-6 py-4">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>

          <Button
            disabled={
              loading ||
              rows.length === 0 ||
              invalidRows.length > 0
            }
            onClick={confirmImport}
          >
            <Upload className="size-4" />

            Import {validRows.length} materials
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
