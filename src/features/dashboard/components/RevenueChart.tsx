import { useId } from 'react'

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { ChartNoAxesCombined } from 'lucide-react'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { formatCurrency } from '@/lib/formatters'

import type {
  RevenuePeriod,
} from '../hooks/useDashboard'

import {
  formatChartDate,
} from '../utils/dashboardMetrics'

interface RevenueChartProps {
  data: {
    date: string
    revenue: number
  }[]

  period: RevenuePeriod

  onPeriodChange: (
    period: RevenuePeriod,
  ) => void
}

function formatAxisValue(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)
}

export default function RevenueChart({
  data,
  period,
  onPeriodChange,
}: RevenueChartProps) {
  const gradientId = useId()

  const totalRevenue = data.reduce(
    (total, item) => total + item.revenue,
    0,
  )

  return (
    <section className="min-w-0 rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ChartNoAxesCombined className="size-5 text-primary" />

            <h2 className="font-semibold">
              Revenue activity
            </h2>
          </div>

          <p className="mt-1 text-xs text-muted-foreground">
            Daily invoiced revenue excluding GST
          </p>
        </div>

        <Select
          value={String(period)}
          onValueChange={(value) => {
            const nextPeriod = Number(value)

            if (
              nextPeriod === 7 ||
              nextPeriod === 14 ||
              nextPeriod === 30
            ) {
              onPeriodChange(nextPeriod)
            }
          }}
        >
          <SelectTrigger
            aria-label="Revenue reporting period"
            className="w-[135px]"
          >
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="7">
              Last 7 days
            </SelectItem>

            <SelectItem value="14">
              Last 14 days
            </SelectItem>

            <SelectItem value="30">
              Last 30 days
            </SelectItem>

          </SelectContent>
        </Select>
      </div>

      <div className="mt-5">
        <p className="text-2xl font-bold tracking-tight tabular-nums">
          {formatCurrency(totalRevenue)}
        </p>

        <p className="mt-1 text-xs text-muted-foreground">
          Total revenue during selected period
        </p>
      </div>

      <div className="mt-6 h-[245px] w-full">
        <ResponsiveContainer
          width="100%"
          height="100%"
          minWidth={0}
        >
          <AreaChart
            data={data}
            margin={{
              top: 10,
              right: 10,
              bottom: 0,
              left: 0,
            }}
          >
            <defs>
              <linearGradient
                id={gradientId}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#e96532"
                  stopOpacity={0.25}
                />

                <stop
                  offset="100%"
                  stopColor="#e96532"
                  stopOpacity={0.02}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              stroke="#e0e5df"
              strokeDasharray="4 4"
            />

            <XAxis
              dataKey="date"
              tickFormatter={formatChartDate}
              axisLine={false}
              tickLine={false}
              tickMargin={12}
              minTickGap={25}
              tick={{
                fill: '#59645f',
                fontSize: 11,
              }}
            />

            <YAxis
              tickFormatter={formatAxisValue}
              axisLine={false}
              tickLine={false}
              width={65}
              tick={{
                fill: '#59645f',
                fontSize: 11,
              }}
            />

            <Tooltip
              labelFormatter={(value) =>
                formatChartDate(String(value))
              }
              formatter={(value) => [
                formatCurrency(Number(value ?? 0)),
                'Invoiced revenue',
              ]}
              contentStyle={{
                borderRadius: '10px',
                border: '1px solid #e0e5df',
                backgroundColor: '#ffffff',
                fontSize: '12px',
                boxShadow:
                  '0 4px 12px rgb(24 33 31 / 8%)',
              }}
            />

            <Area
              type="linear"
              dataKey="revenue"
              stroke="#e96532"
              strokeWidth={2.5}
              fill={`url(#${gradientId})`}
              activeDot={{
                r: 5,
                fill: '#e96532',
                stroke: '#ffffff',
                strokeWidth: 2,
              }}
            />

          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <span className="size-2.5 rounded-sm bg-primary" />

        <span className="text-xs text-muted-foreground">
          Invoiced revenue
        </span>
      </div>
    </section>
  )
}
