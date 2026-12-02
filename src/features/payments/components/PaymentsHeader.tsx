import {
  Wallet,
  Plus,
  ShieldCheck,
} from 'lucide-react'

import { Button } from '@/components/ui/button'

interface PaymentsHeaderProps {
  onRecordPayment: () => void
}

export default function PaymentsHeader({
  onRecordPayment,
}: PaymentsHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-primary">
          <Wallet className="size-4" />
          Financial management
        </div>

        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Payments & outstanding dues
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Record customer payments, allocate receipts
          and monitor outstanding invoices.
        </p>

        <div className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-[#e4f2ec] px-2.5 py-1.5 text-xs font-medium text-[#267d68]">
          <ShieldCheck className="size-3.5" />
          Super Admin only
        </div>
      </div>

      <Button onClick={onRecordPayment}>
        <Plus className="size-4" />
        Record payment
      </Button>
    </div>
  )
}