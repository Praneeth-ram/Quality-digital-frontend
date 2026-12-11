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
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <div className="mb-1 flex items-center gap-2 text-xs font-medium text-primary">
          <Wallet className="size-4" />
          Financial management
        </div>

        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Payments &amp; Outstanding Dues
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Record customer payments, allocate receipts and monitor outstanding invoices.
        </p>
      </div>

      <Button className="font-medium" onClick={onRecordPayment}>
        <Plus className="size-4" />
        Record Payment
      </Button>
    </div>
  )
}