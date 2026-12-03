import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import {
  UserRoundPlus,
  Save,
  Building2,
  UserRound,
} from 'lucide-react'

import { toast } from 'sonner'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'

import { cn } from '@/lib/utils'

import { useCustomerStore } from '@/stores/customerStore'

import {
  customerSchema,
  CUSTOMER_DEFAULT_VALUES,
  type CustomerFormValues,
} from '../schemas/customerSchema'

import type { Customer } from '@/types/customertypes'

interface CustomerFormDialogProps {
  customer?: Customer
  onClose: () => void
  onSaved?: (customer: Customer) => void
}

export default function CustomerFormDialog({
  customer,
  onClose,
  onSaved,
}: CustomerFormDialogProps) {
  const createCustomer = useCustomerStore(
    (state) => state.createCustomer,
  )

  const updateCustomer = useCustomerStore(
    (state) => state.updateCustomer,
  )

  const [error, setError] = useState('')

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),

    defaultValues: customer
      ? {
          name: customer.name,
          contactPerson: customer.contactPerson,
          phone: customer.phone,
          email: customer.email ?? '',
          address: customer.address,
          gstin: customer.gstin ?? '',
          type: customer.type,
          periodicBilling: customer.periodicBilling,
        }
      : CUSTOMER_DEFAULT_VALUES,
  })

  const type = useWatch({
    control,
    name: 'type',
  })

  const periodicBilling = useWatch({
    control,
    name: 'periodicBilling',
  })

  function onSubmit(values: CustomerFormValues) {
    setError('')

    try {
      const saved = customer
        ? updateCustomer(customer.id, values)
        : createCustomer(values)

      toast.success(
        customer
          ? 'Customer updated successfully'
          : 'Customer created successfully',
        {
          description: saved.name,
        },
      )

      onSaved?.(saved)
      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save customer.',
      )
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isSubmitting) {
          onClose()
        }
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-[650px]">
        <DialogHeader>
          <div className="mb-2 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <UserRoundPlus className="size-6" />
          </div>

          <DialogTitle>
            {customer ? 'Edit customer' : 'Add customer'}
          </DialogTitle>

          <DialogDescription>
            Manage customer contact details and billing preferences.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
          noValidate
        >
          <div className="space-y-3">
            <Label>Customer type</Label>

            <div className="grid grid-cols-2 gap-3">
              {([
                {
                  value: 'regular',
                  title: 'Regular customer',
                  description: 'Recurring business',
                  icon: Building2,
                },
                {
                  value: 'one_time',
                  title: 'One-time customer',
                  description: 'Individual orders',
                  icon: UserRound,
                },
              ] as const).map((item) => {
                const Icon = item.icon

                return (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={type === item.value}
                    onClick={() => {
                      setValue('type', item.value, {
                        shouldValidate: true,
                        shouldDirty: true,
                      })

                      if (item.value === 'one_time') {
                        setValue('periodicBilling', false, {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                      }
                    }}
                    className={cn(
                      'rounded-xl border p-4 text-left transition-colors',
                      type === item.value
                        ? 'border-primary bg-primary/5 ring-1 ring-primary/20'
                        : 'hover:bg-muted/50',
                    )}
                  >
                    <Icon className="mb-3 size-5 text-primary" />

                    <p className="text-sm font-semibold">
                      {item.title}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.description}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="customer-name">
                Customer / Business name *
              </Label>

              <Input
                id="customer-name"
                placeholder="Enter customer name"
                {...register('name')}
              />

              {errors.name && (
                <p className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-person">
                Contact person *
              </Label>

              <Input
                id="contact-person"
                placeholder="Enter contact person"
                {...register('contactPerson')}
              />

              {errors.contactPerson && (
                <p className="text-xs text-destructive">
                  {errors.contactPerson.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-phone">
                Phone number *
              </Label>

              <Input
                id="customer-phone"
                type="tel"
                placeholder="+91XXXXXXXXXX"
                {...register('phone')}
              />

              {errors.phone && (
                <p className="text-xs text-destructive">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-email">
                Email address
              </Label>

              <Input
                id="customer-email"
                type="email"
                placeholder="customer@example.com"
                {...register('email')}
              />

              {errors.email && (
                <p className="text-xs text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="customer-address">
              Address *
            </Label>

            <Textarea
              id="customer-address"
              rows={3}
              placeholder="Enter complete customer address"
              {...register('address')}
            />

            {errors.address && (
              <p className="text-xs text-destructive">
                {errors.address.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="customer-gstin">
              GSTIN (optional)
            </Label>

            <Input
              id="customer-gstin"
              maxLength={15}
              className="uppercase"
              placeholder="Enter 15-character GSTIN"
              {...register('gstin')}
            />

            {errors.gstin && (
              <p className="text-xs text-destructive">
                {errors.gstin.message}
              </p>
            )}
          </div>

          {type === 'regular' && (
            <div className="flex items-start gap-3 rounded-xl border bg-muted/30 p-4">
              <Checkbox
                id="periodic-billing"
                className="mt-0.5 size-5 border-2 border-foreground/40 bg-background shadow-sm data-checked:border-primary data-checked:bg-primary"
                checked={periodicBilling}
                onCheckedChange={(value) =>
                  setValue(
                    'periodicBilling',
                    value === true,
                    {
                      shouldValidate: true,
                      shouldDirty: true,
                    },
                  )
                }
              />

              <div>
                <Label htmlFor="periodic-billing" className="cursor-pointer text-sm font-semibold">
                  Enable periodic billing
                </Label>

                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Allow multiple jobs to be consolidated into a bill for a selected billing period.
                </p>

                {errors.periodicBilling && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.periodicBilling.message}
                  </p>
                )}
              </div>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-[#feecec] p-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={onClose}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isSubmitting}
            >
              <Save className="size-4" />

              {isSubmitting
                ? 'Saving...'
                : customer
                  ? 'Save changes'
                  : 'Create customer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
