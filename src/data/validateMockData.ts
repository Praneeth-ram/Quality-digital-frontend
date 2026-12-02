import { mockCustomers } from '@/data/customersmock'
import { mockProducts } from '@/data/productsmock'
import { mockMachines } from '@/data/machinesmock'
import { mockJobs } from '@/data/jobsmock'
import { mockInventory } from '@/data/inventorymock'

import {
  mockInvoices,
  mockPayments,
  mockPaymentAllocations,
} from '@/data/financemock'

export function validateMockData() {
  const errors: string[] = []

  for (const job of mockJobs) {
    if (
      !mockCustomers.some(
        (customer) => customer.id === job.customerId,
      )
    ) {
      errors.push(`${job.jobNumber}: Invalid customer`)
    }

    if (
      !mockProducts.some(
        (product) => product.id === job.productId,
      )
    ) {
      errors.push(`${job.jobNumber}: Invalid product`)
    }

    if (
      job.machineId &&
      !mockMachines.some(
        (machine) => machine.id === job.machineId,
      )
    ) {
      errors.push(`${job.jobNumber}: Invalid machine`)
    }

    if (
      job.statusHistory.at(-1)?.newStatus !== job.status
    ) {
      errors.push(`${job.jobNumber}: Invalid status history`)
    }
  }

  for (const invoice of mockInvoices) {
    for (const jobId of invoice.jobIds) {
      const job = mockJobs.find(
        (item) => item.id === jobId,
      )

      if (!job || job.customerId !== invoice.customerId) {
        errors.push(
          `${invoice.invoiceNumber}: Invalid job reference`,
        )
      }
    }
  }

  for (const allocation of mockPaymentAllocations) {
    const payment = mockPayments.find(
      (item) => item.id === allocation.paymentId,
    )

    const invoice = mockInvoices.find(
      (item) => item.id === allocation.invoiceId,
    )

    if (
      !payment ||
      !invoice ||
      payment.customerId !== invoice.customerId
    ) {
      errors.push(
        `${allocation.id}: Invalid payment allocation`,
      )
    }
  }

  if (errors.length > 0) {
    throw new Error(
      `Mock data validation failed:\n${errors.join('\n')}`,
    )
  }

  return {
    customers: mockCustomers.length,
    products: mockProducts.length,
    machines: mockMachines.length,
    jobs: mockJobs.length,
    inventory: mockInventory.length,
    invoices: mockInvoices.length,
    payments: mockPayments.length,
    allocations: mockPaymentAllocations.length,
  }
}