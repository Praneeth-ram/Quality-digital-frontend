import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Building2, CheckCircle2, Eye, MessageSquare, Save, Settings } from 'lucide-react'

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
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            <Settings className="size-4 text-primary" />
            Workspace configuration
          </div>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight sm:text-3xl">Settings</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage business profile, notification preferences and message templates.</p>
        </div>
        <Button onClick={save}>
          <Save className="size-4" />
          Save settings
        </Button>
      </header>

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-success/20 bg-success-background px-4 py-3 text-sm font-medium text-success">
          <CheckCircle2 className="size-4 shrink-0" />
          Settings saved successfully.
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden shadow-sm">
          <CardHeader className="flex-row items-center gap-2 border-b bg-muted/20 py-3.5">
            <Building2 className="size-4 text-primary" />
            <CardTitle className="text-base">Business profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-5">
            <div className="space-y-1.5">
              <Label>Business name</Label>
              <Input value={settings.businessName} onChange={(event) => useSettingsStore.setState({ businessName: event.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Address</Label>
              <Textarea rows={3} value={settings.address} onChange={(event) => useSettingsStore.setState({ address: event.target.value })} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Phone</Label>
                <Input value={settings.phone} onChange={(event) => useSettingsStore.setState({ phone: event.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input type="email" value={settings.email} onChange={(event) => useSettingsStore.setState({ email: event.target.value })} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden shadow-sm">
          <CardHeader className="flex-row items-center justify-between gap-2 border-b bg-muted/20 py-3.5">
            <div className="flex items-center gap-2">
              <MessageSquare className="size-4 text-[#267d68]" />
              <CardTitle className="text-base">WhatsApp integration</CardTitle>
            </div>
            <Badge
              variant={settings.whatsappState === 'configured' ? 'secondary' : 'outline'}
              className="capitalize"
            >
              {settings.whatsappState}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4 pt-5">
            <p className="rounded-lg border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
              This UI is simulated only. It does not connect to WhatsApp or XeniaMobi.
            </p>
            <div className="space-y-1.5">
              <Label>Connection mode</Label>
              <select
                className="h-9 w-full rounded-lg border bg-background px-3 text-sm"
                value={settings.whatsappState}
                onChange={(event) => useSettingsStore.setState({ whatsappState: event.target.value as 'disconnected' | 'configured' | 'simulated' })}
              >
                <option value="disconnected">Disconnected</option>
                <option value="configured">Configured</option>
                <option value="simulated">Simulated</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Job received template</Label>
              <Textarea rows={2} value={settings.whatsappTemplateJobEntered} onChange={(event) => useSettingsStore.setState({ whatsappTemplateJobEntered: event.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Job completed template</Label>
              <Textarea rows={2} value={settings.whatsappTemplateCompleted} onChange={(event) => useSettingsStore.setState({ whatsappTemplateCompleted: event.target.value })} />
            </div>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={settings.notificationsEnabled}
                onChange={(event) => useSettingsStore.setState({ notificationsEnabled: event.target.checked })}
              />
              Enable notification preferences
            </label>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden shadow-sm">
        <CardHeader className="flex-row items-center gap-2 border-b bg-muted/20 py-3.5">
          <Eye className="size-4 text-primary" />
          <CardTitle className="text-base">Template preview</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 pt-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#267d68]/20 bg-[#e4f2ec]/40 p-4">
            <p className="text-xs font-medium text-[#267d68]">Job received</p>
            <p className="mt-2 text-sm leading-relaxed">
              {settings.whatsappTemplateJobEntered.replace('{{customer}}', 'Customer').replace('{{job}}', 'QD-001')}
            </p>
          </div>
          <div className="rounded-xl border border-[#267d68]/20 bg-[#e4f2ec]/40 p-4">
            <p className="text-xs font-medium text-[#267d68]">Job completed</p>
            <p className="mt-2 text-sm leading-relaxed">
              {settings.whatsappTemplateCompleted.replace('{{customer}}', 'Customer').replace('{{job}}', 'QD-001')}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
