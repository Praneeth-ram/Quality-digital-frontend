import { Ruler } from 'lucide-react'

import type { DimensionUnit } from '@/types/jobtypes'

import {
  calculatePrintArea,
  formatPrintArea,
} from '../utils/jobDimensions'

interface PrintDimensionPreviewProps {
  width: number
  height: number
  unit: DimensionUnit
  quantity: number
}

export default function PrintDimensionPreview({
  width,
  height,
  unit,
  quantity,
}: PrintDimensionPreviewProps) {
  const valid =
    Number.isFinite(width) &&
    Number.isFinite(height) &&
    width > 0 &&
    height > 0

  const area = calculatePrintArea(
    { width, height, unit },
    quantity,
  )

  const scale = valid
    ? Math.min(220 / width, 130 / height)
    : 1

  const previewWidth = valid ? width * scale : 160
  const previewHeight = valid ? height * scale : 100

  const x = (320 - previewWidth) / 2
  const y = (220 - previewHeight) / 2 + 8

  return (
    <section className="overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center gap-2 border-b px-4 py-3">
        <Ruler className="size-4 text-primary" />

        <h3 className="text-sm font-semibold">
          Print preview
        </h3>
      </div>

      <div className="bg-[#f7f7f2] p-4">
        <svg
          viewBox="0 0 320 240"
          className="mx-auto h-56 w-full"
          role="img"
          aria-label="Proportional print dimension preview"
        >
          <defs>
            <pattern
              id="print-preview-grid"
              width="16"
              height="16"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M16 0H0V16"
                fill="none"
                stroke="#dce3dc"
                strokeWidth="0.6"
              />
            </pattern>
          </defs>

          <rect
            width="320"
            height="240"
            fill="url(#print-preview-grid)"
          />

          <rect
            x={x}
            y={y}
            width={previewWidth}
            height={previewHeight}
            fill={valid ? '#fce9df' : '#eef0eb'}
            stroke={valid ? '#e96532' : '#a9b8af'}
            strokeWidth="1.5"
            strokeDasharray="5 3"
          />

          <path
            d={`M${x} ${y - 16}H${x + previewWidth}`}
            stroke="#78837f"
          />

          <path
            d={`M${x} ${y - 21}V${y - 11}
                M${x + previewWidth} ${y - 21}V${y - 11}`}
            stroke="#78837f"
          />

          <text
            x={160}
            y={y - 24}
            textAnchor="middle"
            fontSize="11"
            fontWeight="500"
            fill="#59645f"
          >
            {valid ? `${width} ${unit}` : 'Width'}
          </text>

          <path
            d={`M${x + previewWidth + 15} ${y}
                V${y + previewHeight}`}
            stroke="#78837f"
          />

          <path
            d={`M${x + previewWidth + 10} ${y}h10
                M${x + previewWidth + 10} ${y + previewHeight}h10`}
            stroke="#78837f"
          />

          <text
            x={x + previewWidth + 29}
            y={y + previewHeight / 2}
            textAnchor="middle"
            fontSize="11"
            fill="#59645f"
            transform={`rotate(90 ${x + previewWidth + 29} ${y + previewHeight / 2})`}
          >
            {valid ? `${height} ${unit}` : 'Height'}
          </text>

          {previewWidth >= 100 && previewHeight >= 45 && (
            <>
              <text
                x="160"
                y={y + previewHeight / 2 - 4}
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill={valid ? '#b74a20' : '#78837f'}
              >
                Print surface
              </text>

              <text
                x="160"
                y={y + previewHeight / 2 + 14}
                textAnchor="middle"
                fontSize="10"
                fill="#59645f"
              >
                {valid
                  ? `${formatPrintArea(
                      calculatePrintArea({
                        width,
                        height,
                        unit,
                      }),
                    )} sq ft`
                  : 'Enter dimensions'}
              </text>
            </>
          )}
        </svg>

        <p className="text-center text-[11px] text-muted-foreground">
          Proportional preview · Not actual print size
        </p>
      </div>

      <div className="grid grid-cols-2 divide-x border-t">
        <div className="p-4">
          <p className="text-xs text-muted-foreground">
            Area per piece
          </p>

          <p className="mt-1 text-lg font-bold tabular-nums">
            {formatPrintArea(
              calculatePrintArea({
                width,
                height,
                unit,
              }),
            )}

            <span className="ml-1 text-xs font-normal text-muted-foreground">
              sq ft
            </span>
          </p>
        </div>

        <div className="p-4">
          <p className="text-xs text-muted-foreground">
            Total print area
          </p>

          <p className="mt-1 text-lg font-bold text-[#267d68] tabular-nums">
            {formatPrintArea(area)}

            <span className="ml-1 text-xs font-normal text-muted-foreground">
              sq ft
            </span>
          </p>
        </div>
      </div>
    </section>
  )
}