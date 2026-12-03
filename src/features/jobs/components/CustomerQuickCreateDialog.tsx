import { useMemo, useState } from 'react'
import { Building2, Plus } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useCustomerStore } from '@/stores/customerStore'
import type { Customer, CustomerType } from '@/types/customertypes'

interface Props { customers: readonly Customer[]; onCreated: (customer: Customer) => void }

const emptyForm = { name: '', contactPerson: '', phone: '', email: '', address: '', gstin: '', type: 'regular' as CustomerType }

export default function CustomerQuickCreateDialog({ customers, onCreated }: Props) {
  const createCustomer = useCustomerStore((state) => state.createCustomer)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const setField = (key: keyof typeof form, value: string) => setForm((previous) => ({ ...previous, [key]: value }))
  const duplicate = useMemo(() => { const phone = form.phone.replace(/\D/g, ''); const name = form.name.trim().toLowerCase(); return customers.find((customer) => (phone && customer.phone.replace(/\D/g, '') === phone) || (name.length > 2 && customer.name.toLowerCase() === name)) }, [customers, form.name, form.phone])

  function close() { setOpen(false); setForm(emptyForm); setError('') }
  function submit() { try { const customer = createCustomer({ ...form, periodicBilling: form.type === 'regular', email: form.email || undefined, gstin: form.gstin || undefined }); onCreated(customer); close() } catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to add customer.') } }

  return <><Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}><Plus className="size-3.5" /> Add new customer</Button><Dialog open={open} onOpenChange={(next) => next ? setOpen(true) : close()}><DialogContent className="sm:max-w-xl"><DialogHeader className="space-y-1 border-b pb-4"><DialogTitle>Add new customer</DialogTitle><DialogDescription>Create the customer record without leaving this job.</DialogDescription></DialogHeader><div className="space-y-5">{error && <p role="alert" className="rounded-md bg-error-background p-3 text-xs text-error">{error}</p>}{duplicate && <div className="rounded-md border border-[#efd6a2] bg-[#fff3db]/60 p-3 text-xs leading-relaxed text-[#8a5a08]">A similar customer already exists: <b>{duplicate.name}</b> · {duplicate.phone}</div>}<div className="grid gap-x-5 gap-y-4 sm:grid-cols-2"><div className="space-y-2 sm:col-span-2"><Label>Company / customer name *</Label><Input className="h-10" autoFocus value={form.name} onChange={(event) => setField('name', event.target.value)} placeholder="e.g. ABC Enterprises" /></div><div className="space-y-2"><Label>Contact person *</Label><Input className="h-10" value={form.contactPerson} onChange={(event) => setField('contactPerson', event.target.value)} placeholder="Full name" /></div><div className="space-y-2"><Label>Mobile number *</Label><Input className="h-10" value={form.phone} onChange={(event) => setField('phone', event.target.value)} placeholder="10-digit mobile number" /></div><div className="space-y-2"><Label>Email <span className="font-normal text-muted-foreground">(optional)</span></Label><Input className="h-10" type="email" value={form.email} onChange={(event) => setField('email', event.target.value)} placeholder="name@company.com" /></div><div className="space-y-2"><Label>Customer type</Label><Select value={form.type} onValueChange={(value) => setField('type', value)}><SelectTrigger className="h-10"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="regular">Regular customer</SelectItem><SelectItem value="one_time">One-time customer</SelectItem></SelectContent></Select></div><div className="space-y-2 sm:col-span-2"><Label>Address *</Label><Input className="h-10" value={form.address} onChange={(event) => setField('address', event.target.value)} placeholder="Billing or delivery address" /></div><div className="space-y-2 sm:col-span-2"><Label>GSTIN <span className="font-normal text-muted-foreground">(optional)</span></Label><Input className="h-10" value={form.gstin} onChange={(event) => setField('gstin', event.target.value.toUpperCase())} placeholder="Optional GST identification number" /></div></div></div><DialogFooter className="mt-1"><Button type="button" variant="outline" onClick={close}>Cancel</Button><Button type="button" disabled={Boolean(duplicate)} onClick={submit}><Building2 className="size-4" /> Save and select customer</Button></DialogFooter></DialogContent></Dialog></>
}
