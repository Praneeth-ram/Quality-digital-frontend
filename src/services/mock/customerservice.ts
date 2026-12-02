import { mockCustomers } from '@/data/customersmock'

import { customerSchema } from '@/features/customers/schemas/customerSchema'

import type { User } from '@/types/authtypes'

import type {
  Customer,
  CreateCustomerInput,
  UpdateCustomerInput,
} from '@/types/customertypes'

function requireCustomerPermission(user: User) {
  if (
    !user.isActive ||
    !['super_admin', 'admin'].includes(user.role)
  ) {
    throw new Error(
      'You do not have permission to manage customers.',
    )
  }
}

function normalizeCustomer(
  input: CreateCustomerInput,
): CreateCustomerInput {
  const parsed = customerSchema.parse({
    ...input,
    email: input.email ?? '',
    gstin: input.gstin ?? '',
  })

  return {
    ...parsed,
    email: parsed.email || undefined,
    gstin: parsed.gstin || undefined,
  }
}

export const customerService = {
  getInitialCustomers(): Customer[] {
    return structuredClone(mockCustomers)
  },

  createCustomer(
    customers: readonly Customer[],
    input: CreateCustomerInput,
    user: User,
  ): Customer {
    requireCustomerPermission(user)

    const normalized = normalizeCustomer(input)

    const highestNumber = customers.reduce(
      (highest, customer) => {
        const match = /^CUS-(\d+)$/.exec(customer.id)

        return match
          ? Math.max(highest, Number(match[1]))
          : highest
      },
      0,
    )

    return {
      ...normalized,
      id: `CUS-${String(highestNumber + 1).padStart(3, '0')}`,
      isActive: true,
      createdAt: new Date().toISOString(),
    }
  },

  updateCustomer(
    customer: Customer,
    input: UpdateCustomerInput,
    user: User,
  ): Customer {
    requireCustomerPermission(user)

    const normalized = normalizeCustomer({
      name: input.name ?? customer.name,
      contactPerson:
        input.contactPerson ?? customer.contactPerson,
      phone: input.phone ?? customer.phone,
      email: input.email ?? customer.email,
      address: input.address ?? customer.address,
      gstin: input.gstin ?? customer.gstin,
      type: input.type ?? customer.type,
      periodicBilling:
        input.periodicBilling ?? customer.periodicBilling,
    })

    return {
      ...customer,
      ...normalized,
    }
  },
}