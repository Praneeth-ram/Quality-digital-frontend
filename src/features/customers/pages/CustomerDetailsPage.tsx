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

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'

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

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated,
  )

  const customer = useCustomerStore(
    (state) => state.customers.find(
      (item) => item.id === customerId,
    ),
  )

  const jobs = useJobStore((state) => state.jobs)

  const machines = useMachineStore(
    (state) => state.machines,
  )

  const [editing, setEditing] = useState(false)

  const [selectedJobId, setSelectedJobId] =
    useState<string | null>(null)

  const canManage =
    isAuthenticated &&
    user?.isActive === true &&
    ['super_admin', 'admin'].includes(user.role)

  const customerJobs = useMemo(
    () => canManage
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

  const selectedJob = customerJobs.find(
    (job) => job.id === selectedJobId,
  ) ?? null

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

        <h1 className="text-xl font-semibold">
          Customer not found
        </h1>

        <Button
          variant="outline"
          onClick={() => navigate('/customers')}
        >
          <ArrowLeft className="size-4" />
          Back to customers
        </Button>
      </div>
    )
  }

  const Icon = customer.type === 'regular'
    ? Building2
    : UserRound

  const isOwner = user.role === 'super_admin'

  const metrics = [
    {
      label: 'Total jobs',
      value: customerJobs.length,
      icon: ClipboardList,
    },
    {
      label: 'Active jobs',
      value: customerJobs.filter(
        (job) =>
          job.status !== 'completed' &&
          job.status !== 'delivered',
      ).length,
      icon: Activity,
    },
    {
      label: 'Ready for delivery',
      value: customerJobs.filter(
        (job) => job.status === 'completed',
      ).length,
      icon: PackageCheck,
    },
    {
      label: 'Delivered jobs',
      value: customerJobs.filter(
        (job) => job.status === 'delivered',
      ).length,
      icon: ReceiptText,
    },
  ]

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        className="-ml-2"
        onClick={() => navigate('/customers')}
      >
        <ArrowLeft className="size-4" />
        Back to customers
      </Button>

      <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="bg-[#18211f] p-4 text-white sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <Icon className="size-6 text-[#e96532]" />
              </div>

              <div>
                <p className="font-mono text-xs text-white/50">
                  {customer.id}
                </p>

                <h1 className="mt-1 text-xl font-bold sm:text-2xl">
                  {customer.name}
                </h1>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <CustomerTypeBadge type={customer.type} />

                  {customer.periodicBilling && (
                    <span className="rounded-md bg-white/10 px-2 py-1 text-[11px]">
                      Periodic billing
                    </span>
                  )}

                  <span
                    className={
                      customer.isActive
                        ? 'rounded-md bg-[#e4f2ec] px-2 py-1 text-[11px] font-medium text-[#267d68]'
                        : 'rounded-md bg-error-background px-2 py-1 text-[11px] font-medium text-error'
                    }
                  >
                    {customer.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                onClick={() => navigate('/jobs/create')}
              >
                <ClipboardList className="size-4" />
                New job
              </Button>

              <Button onClick={() => setEditing(true)}>
                <Pencil className="size-4" />
                Edit customer
              </Button>
            </div>
          </div>
        </div>

        <div className="grid gap-px border-t bg-border sm:grid-cols-2 xl:grid-cols-4">
          <div className="flex items-start gap-3 bg-card p-4">
            <UserRound className="mt-0.5 size-4 text-muted-foreground" />

            <div>
              <p className="text-xs text-muted-foreground">
                Contact person
              </p>

              <p className="mt-1 text-sm font-medium">
                {customer.contactPerson}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-card p-4">
            <Phone className="mt-0.5 size-4 text-muted-foreground" />

            <div>
              <p className="text-xs text-muted-foreground">
                Phone
              </p>

              <a
                href={`tel:${customer.phone}`}
                className="mt-1 block text-sm font-medium hover:text-primary"
              >
                {customer.phone}
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-card p-4">
            <Mail className="mt-0.5 size-4 text-muted-foreground" />

            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">
                Email
              </p>

              <p className="mt-1 break-all text-sm font-medium">
                {customer.email ?? 'Not provided'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-card p-4">
            <CalendarDays className="mt-0.5 size-4 text-muted-foreground" />

            <div>
              <p className="text-xs text-muted-foreground">
                Customer since
              </p>

              <p className="mt-1 text-sm font-medium">
                {formatDate(customer.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-card p-4 sm:col-span-2 xl:col-span-3">
            <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

            <div>
              <p className="text-xs text-muted-foreground">
                Address
              </p>

              <p className="mt-1 text-sm font-medium">
                {customer.address}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-card p-4 sm:col-span-2 xl:col-span-1">
            <ReceiptText className="mt-0.5 size-4 text-muted-foreground" />

            <div>
              <p className="text-xs text-muted-foreground">
                GSTIN
              </p>

              <p className="mt-1 font-mono text-sm font-medium">
                {customer.gstin ?? 'Not provided'}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {metrics.map((metric) => {
          const MetricIcon = metric.icon

          return (
            <div
              key={metric.label}
              className="rounded-xl border bg-card p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-muted-foreground">
                  {metric.label}
                </p>

                <MetricIcon className="size-4 text-primary" />
              </div>

              <p className="mt-3 text-3xl font-bold">
                {metric.value}
              </p>
            </div>
          )
        })}
      </div>

      <Tabs
        key={isOwner ? 'owner' : 'admin'}
        defaultValue="jobs"
      >
        <TabsList>
          <TabsTrigger value="jobs">
            Job history
          </TabsTrigger>

          {isOwner && (
            <TabsTrigger value="finance">
              Financial account
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="jobs" className="mt-4">
          <CustomerJobHistory
            jobs={customerJobs}
            onViewJob={setSelectedJobId}
          />
        </TabsContent>

        {isOwner && (
          <TabsContent value="finance" className="mt-4">
            <CustomerFinancialAccount
              customerId={customer.id}
            />
          </TabsContent>
        )}
      </Tabs>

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
