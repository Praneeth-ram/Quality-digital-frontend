import { useState } from 'react'
import { Navigate } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'

import { useAuthStore } from '@/stores/authStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { useActivityStore } from '@/stores/activityStore'

export default function SettingsPage() {
  const user = useAuthStore((state) => state.user)
  const settings = useSettingsStore()
  const record = useActivityStore((state) => state.record)
  const [saved, setSaved] = useState(false)

  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'super_admin') return <Navigate to="/unauthorized" replace />

  function save() {
    settings.updateSettings({
      businessName: settings.businessName,
      address: settings.address,
      phone: settings.phone,
      email: settings.email,
      whatsappState: settings.whatsappState,
      whatsappTemplateJobEntered: settings.whatsappTemplateJobEntered,
      whatsappTemplateCompleted: settings.whatsappTemplateCompleted,
      notificationsEnabled: settings.notificationsEnabled,
    })
    record('Application settings updated', 'settings', 'business-settings', undefined, settings.businessName)
    setSaved(true)
  }

  return (
    <div className="space-y-6">
      <header><p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Workspace configuration</p><h1 className="mt-1 font-heading text-2xl font-bold">Settings</h1></header>
      {saved && <p className="rounded-lg border border-success/20 bg-success-background p-3 text-sm text-success">Settings saved.</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card><CardHeader><CardTitle>Business profile</CardTitle></CardHeader><CardContent className="space-y-3"><div className="space-y-1"><Label>Business name</Label><Input value={settings.businessName} onChange={(event) => useSettingsStore.setState({ businessName: event.target.value })} /></div><div className="space-y-1"><Label>Address</Label><Textarea value={settings.address} onChange={(event) => useSettingsStore.setState({ address: event.target.value })} /></div><div className="grid gap-3 sm:grid-cols-2"><div className="space-y-1"><Label>Phone</Label><Input value={settings.phone} onChange={(event) => useSettingsStore.setState({ phone: event.target.value })} /></div><div className="space-y-1"><Label>Email</Label><Input type="email" value={settings.email} onChange={(event) => useSettingsStore.setState({ email: event.target.value })} /></div></div></CardContent></Card>
        <Card><CardHeader className="flex-row items-center justify-between"><CardTitle>WhatsApp integration</CardTitle><Badge variant={settings.whatsappState === 'configured' ? 'secondary' : 'outline'}>{settings.whatsappState}</Badge></CardHeader><CardContent className="space-y-3"><p className="text-sm text-muted-foreground">This UI is simulated only. It does not connect to WhatsApp or XeniaMobi.</p><select className="h-9 w-full rounded-lg border bg-background px-3 text-sm" value={settings.whatsappState} onChange={(event) => useSettingsStore.setState({ whatsappState: event.target.value as 'disconnected' | 'configured' | 'simulated' })}><option value="disconnected">Disconnected</option><option value="configured">Configured</option><option value="simulated">Simulated</option></select><div className="space-y-1"><Label>Job received template</Label><Textarea value={settings.whatsappTemplateJobEntered} onChange={(event) => useSettingsStore.setState({ whatsappTemplateJobEntered: event.target.value })} /></div><div className="space-y-1"><Label>Job completed template</Label><Textarea value={settings.whatsappTemplateCompleted} onChange={(event) => useSettingsStore.setState({ whatsappTemplateCompleted: event.target.value })} /></div><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={settings.notificationsEnabled} onChange={(event) => useSettingsStore.setState({ notificationsEnabled: event.target.checked })} /> Enable notification preferences</label></CardContent></Card>
      </div>
      <Card><CardHeader><CardTitle>Template preview</CardTitle></CardHeader><CardContent className="grid gap-3 sm:grid-cols-2"><div className="rounded-lg border p-4"><p className="text-xs text-muted-foreground">Job received</p><p className="mt-2 text-sm">{settings.whatsappTemplateJobEntered.replace('{{customer}}', 'Customer').replace('{{job}}', 'QD-001')}</p></div><div className="rounded-lg border p-4"><p className="text-xs text-muted-foreground">Job completed</p><p className="mt-2 text-sm">{settings.whatsappTemplateCompleted.replace('{{customer}}', 'Customer').replace('{{job}}', 'QD-001')}</p></div></CardContent></Card>
      <div className="flex justify-end"><Button onClick={save}>Save settings</Button></div>
    </div>
  )
}
