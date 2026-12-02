import { Truck } from 'lucide-react'

export default function DeliveryHeader() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <div className="mb-2 flex items-center gap-2">
          <Truck className="size-4 text-primary" />

          <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Production & delivery
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Deliveries
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Track completed orders and confirm customer deliveries.
        </p>
      </div>

      <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2">
        <span className="size-2 rounded-full bg-[#267d68]" />

        <span className="text-xs font-medium">
          Delivery workspace
        </span>
      </div>
    </div>
  )
}