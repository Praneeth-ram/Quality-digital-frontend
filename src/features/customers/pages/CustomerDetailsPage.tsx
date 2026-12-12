import { useMemo, useState } from 'react'

import {
  Navigate,
  useNavigate,
  useParams,
} from 'react-router-dom'

import {
  ArrowLeft,
  Building2,
  UserRound,
  Pencil,
  Phone,
  Mail,
  MapPin,
  CalendarDays,
  ClipboardList,
  PackageCheck,
  Activity,
  ReceiptText,
} from 'lucide-react'

import { Button } from '@/components/ui/button'

import { useAuthStore } from '@/stores/authStore'
import { useCustomerStore } from '@/stores/customerStore'
import { useJobStore } from '@/stores/jobStore'
import { useMachineStore } from '@/stores/machineStore'

import JobDetailsSheet from '@/features/jobs/components/JobDetailsSheet'

import CustomerTypeBadge from '../components/CustomerTypeBadge'
import CustomerFormDialog from '../components/CustomerFormDialog'
import CustomerJobHistory from '../components/CustomerJobHistory'
import CustomerFinancialAccount from '../components/CustomerFinancialAccount'

import { formatDate } from '@/lib/formatters'

export default function CustomerDetailsPage() {
  const { customerId } = useParams()
  const navigate = useNavigate()

  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const customer = useCustomerStore((state) =>
    state.customers.find((item) => item.id === customerId),
  )
  const jobs = useJobStore((state) => state.jobs)
  const machines = useMachineStore((state) => state.machines)

  const [editing, setEditing] = useState(false)
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'jobs' | 'finance'>('jobs')

  const canManage =
    isAuthenticated &&
    user?.isActive === true &&
    ['super_admin', 'admin'].includes(user.role)

  const customerJobs = useMemo(
    () =>
      canManage
        ? jobs
            .filter((job) => job.customerId === customerId)
            .sort(
              (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime(),
            )
        : [],
    [jobs, customerId, canManage],
  )

  const selectedJob =
    customerJobs.find((job) => job.id === selectedJobId) ?? null

  if (!user || !isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!canManage) {
    return <Navigate to="/unauthorized" replace />
  }

  if (!customer) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
        <UserRound className="size-12 text-muted-foreground" />
        <h1 className="text-xl font-medium">Customer not found</h1>
        <Button variant="outline" onClick={() => navigate('/customers')}>
          <ArrowLeft className="size-4" />
          Back to customers
        </Button>
      </div>
    )
  }

  const Icon = customer.type === 'regular' ? Building2 : UserRound
  const isOwner = user.role === 'super_admin'

  const metrics = [
    {
      label: 'Total Jobs',
      value: customerJobs.length,
      icon: ClipboardList,
    },
    {
      label: 'Active Jobs',
      value: customerJobs.filter(
        (job) => job.status !== 'completed' && job.status !== 'delivered',
      ).length,
      icon: Activity,
    },
    {
      label: 'Completed Jobs',
      value: customerJobs.filter((job) => job.status === 'completed').length,
      icon: PackageCheck,
    },
    {
      label: 'Delivered Jobs',
      value: customerJobs.filter((job) => job.status === 'delivered').length,
      icon: ReceiptText,
    },
  ]

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-muted-foreground">
        <button
          type="button"
          onClick={() => navigate('/customers')}
          className="hover:text-foreground"
        >
          Customers
        </button>
        <span>/</span>
        <span className="font-medium text-foreground">Customer Details</span>
      </nav>

      {/* Neutral Profile Header */}
      <section className="rounded-xl border bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-muted text-primary">
              <Icon className="size-5" />
            </div>

            <div>
              <p className="font-mono text-xs text-muted-foreground">{customer.id}</p>
              <h1 className="mt-0.5 text-xl font-medium tracking-tight sm:text-2xl">
                {customer.name}
              </h1>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <CustomerTypeBadge type={customer.type} />

                {customer.periodicBilling && (
                  <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground">
                    Periodic billing
                  </span>
                )}

                <span
                  className={
                    customer.isActive
                      ? 'rounded-md bg-[#e4f2ec] px-2 py-0.5 text-[11px] font-medium text-[#267d68]'
                      : 'rounded-md bg-error-background px-2 py-0.5 text-[11px] font-medium text-error'
                  }
                >
                  {customer.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => setEditing(true)}>
              <Pencil className="size-4" />
              Edit Customer
            </Button>
            <Button onClick={() => navigate(`/jobs/create?customerId=${customer.id}`)}>
              <ClipboardList className="size-4" />
              New Job
            </Button>
          </div>
        </div>
      </section>

      {/* Operational Statistics */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map(({ label, value, icon: MetricIcon }) => (
          <div key={label} className="flex items-start justify-between gap-3 rounded-xl border bg-card p-4">
            <div>
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="mt-1 text-2xl font-medium tracking-tight tabular-nums">{value}</p>
            </div>
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted/60 text-muted-foreground">
              <MetricIcon className="size-4" />
            </div>
          </div>
        ))}
      </div>

      {/* Single Customer Information Panel */}
      <section className="rounded-xl border bg-card p-5">
        <h2 className="mb-4 text-sm font-medium">Customer Information</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-start gap-2.5">
            <UserRound className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Contact person</p>
              <p className="mt-0.5 text-[13px] text-foreground">{customer.contactPerson || '—'}</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Phone</p>
              <a
                href={`tel:${customer.phone}`}
                className="mt-0.5 inline-block text-[13px] text-foreground hover:text-primary hover:underline tabular-nums"
              >
                {customer.phone}
              </a>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Email</p>
              <p className="mt-0.5 break-all text-[13px] text-foreground">{customer.email || 'Not provided'}</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Address</p>
              <p className="mt-0.5 break-words text-[13px] text-foreground">{customer.address || 'Not provided'}</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <ReceiptText className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">GSTIN</p>
              <div className="mt-0.5 flex flex-wrap items-center gap-2">
                <span className="font-mono text-[13px] text-foreground">{customer.gstin ?? 'Not provided'}</span>
                {customer.gstin && (
                  <span className="rounded bg-[#e4f2ec] px-1.5 py-0.5 text-[10px] font-medium text-[#267d68]">
                    GST Registered
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <CalendarDays className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Customer since</p>
              <p className="mt-0.5 text-[13px] text-foreground tabular-nums">{formatDate(customer.createdAt)}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Underline-Style Tabs */}
      <div className="space-y-4">
        <nav className="border-b">
          <div className="flex gap-6">
            <button
              type="button"
              onClick={() => setActiveTab('jobs')}
              className={`border-b-2 py-2.5 text-sm font-medium transition-colors ${
                activeTab === 'jobs'
                  ? 'border-primary text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Job History
            </button>
            {isOwner && (
              <button
                type="button"
                onClick={() => setActiveTab('finance')}
                className={`border-b-2 py-2.5 text-sm font-medium transition-colors ${
                  activeTab === 'finance'
                    ? 'border-primary text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                Financial Account
              </button>
            )}
          </div>
        </nav>

        {activeTab === 'jobs' && (
          <CustomerJobHistory
            jobs={customerJobs}
            onViewJob={setSelectedJobId}
          />
        )}

        {activeTab === 'finance' && isOwner && (
          <CustomerFinancialAccount customerId={customer.id} />
        )}
      </div>

      <JobDetailsSheet
        job={selectedJob}
        user={user}
        machines={machines}
        onClose={() => setSelectedJobId(null)}
      />

      {editing && (
        <CustomerFormDialog
          key={customer.id}
          customer={customer}
          onClose={() => setEditing(false)}
        />
      )}
    </div>
  )
}
