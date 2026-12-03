import { useState } from 'react'
import { PackagePlus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useInventoryStore } from '@/stores/inventoryStore'
import { useJobStore } from '@/stores/jobStore'
import type { Job } from '@/types/jobtypes'

export default function JobMaterialUsageDialog({ job }: { job: Job }) {
  const items = useInventoryStore((state) => state.items)
  const recordMovement = useInventoryStore((state) => state.recordMovement)
  const [open, setOpen] = useState(false)
  const [itemId, setItemId] = useState('')
  const [quantity, setQuantity] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  function close() { setOpen(false); setItemId(''); setQuantity(''); setNotes(''); setError('') }
  function submit() { try { if (!itemId || Number(quantity) <= 0) throw new Error('Select a material and enter a valid quantity.') ; recordMovement({ inventoryItemId: itemId, type: 'stock_out', quantity: Number(quantity), jobId: job.id, reference: job.jobNumber, notes: notes.trim() || undefined }, useJobStore.getState().jobs); toast.success('Material usage recorded'); close() } catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to record material usage.') } }
  return <><Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}><PackagePlus className="size-3.5" /> Record usage</Button><Dialog open={open} onOpenChange={(next) => next ? setOpen(true) : close()}><DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>Record material usage</DialogTitle><DialogDescription>Link consumed stock to {job.jobNumber}.</DialogDescription></DialogHeader><div className="space-y-4">{error && <p role="alert" className="rounded-md bg-error-background p-3 text-xs text-error">{error}</p>}<div className="space-y-2"><Label>Material</Label><Select value={itemId} onValueChange={setItemId}><SelectTrigger className="w-full"><SelectValue placeholder="Select material" /></SelectTrigger><SelectContent>{items.filter((item) => item.isActive).map((item) => <SelectItem key={item.id} value={item.id}>{item.name} · {item.currentStock} {item.unit}</SelectItem>)}</SelectContent></Select></div><div className="space-y-2"><Label>Quantity</Label><Input type="number" min="0.01" step="0.01" value={quantity} onChange={(event) => setQuantity(event.target.value)} placeholder="Enter quantity consumed" /></div><div className="space-y-2"><Label>Notes <span className="font-normal text-muted-foreground">(optional)</span></Label><Input value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="e.g. Main banner print" /></div></div><DialogFooter><Button type="button" variant="outline" onClick={close}>Cancel</Button><Button type="button" onClick={submit}>Save usage</Button></DialogFooter></DialogContent></Dialog></>
}
