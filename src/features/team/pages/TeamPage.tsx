import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Plus } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

import { useAuthStore } from '@/stores/authStore'
import { useTeamStore } from '@/stores/teamStore'
import { useActivityStore } from '@/stores/activityStore'
import type { UserRole } from '@/types/authtypes'

export default function TeamPage() {
  const user = useAuthStore((state) => state.user)
  const users = useTeamStore((state) => state.users)
  const createUser = useTeamStore((state) => state.createUser)
  const updateUser = useTeamStore((state) => state.updateUser)
  const record = useActivityStore((state) => state.record)

  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ name: '', email: '', role: 'operator' as UserRole })

  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'super_admin') return <Navigate to="/unauthorized" replace />

  function submit() {
    setError('')
    try {
      const created = createUser(form)
      record('Team member created', 'team', created.id, undefined, `${created.name} · ${created.role}`)
      setOpen(false)
      setForm({ name: '', email: '', role: 'operator' })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to create team member.')
    }
  }

  function update(id: string, input: { name: string; role: UserRole; isActive: boolean }) {
    try {
      const previous = users.find((item) => item.id === id)
      const updated = updateUser(id, input)
      record('Team member updated', 'team', id, previous ? `${previous.name} · ${previous.role} · ${previous.isActive}` : undefined, `${updated.name} · ${updated.role} · ${updated.isActive}`)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to update team member.')
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Access control</p><h1 className="mt-1 font-heading text-2xl font-bold">Team Management</h1></div><Button onClick={() => setOpen(true)}><Plus className="size-4" /> Add user</Button></header>
      <Card><CardHeader><CardTitle>Workspace users</CardTitle></CardHeader><CardContent className="px-0"><Table><TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader><TableBody>{users.map((member) => <TableRow key={member.id}><TableCell>{member.name}</TableCell><TableCell>{member.email}</TableCell><TableCell><select className="h-8 rounded-lg border bg-background px-2 text-sm" value={member.role} onChange={(event) => update(member.id, { name: member.name, role: event.target.value as UserRole, isActive: member.isActive })}><option value="super_admin">Super Admin</option><option value="admin">Admin</option><option value="operator">Operator</option></select></TableCell><TableCell><Badge variant={member.isActive ? 'secondary' : 'outline'}>{member.isActive ? 'Active' : 'Inactive'}</Badge></TableCell><TableCell className="text-right"><Button variant="outline" size="sm" onClick={() => update(member.id, { name: member.name, role: member.role, isActive: !member.isActive })}>{member.isActive ? 'Deactivate' : 'Activate'}</Button></TableCell></TableRow>)}</TableBody></Table></CardContent></Card>

      <Dialog open={open} onOpenChange={setOpen}><DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>Add team member</DialogTitle></DialogHeader><div className="space-y-3">{error && <p className="rounded-md bg-error-background p-2 text-sm text-error">{error}</p>}<div className="space-y-1"><Label>Name</Label><Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></div><div className="space-y-1"><Label>Email</Label><Input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></div><div className="space-y-1"><Label>Role</Label><select className="h-9 w-full rounded-lg border bg-background px-3 text-sm" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value as UserRole })}><option value="admin">Admin</option><option value="operator">Operator</option><option value="super_admin">Super Admin</option></select></div><div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={submit}>Create user</Button></div></div></DialogContent></Dialog>
    </div>
  )
}
