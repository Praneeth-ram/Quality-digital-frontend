import { useState } from 'react'

import {
  useForm,
  useWatch,
} from 'react-hook-form'

import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { useCustomersCatalogue } from '@/hooks/useCustomersCatalogue'
import { useAuthStore } from '@/stores/authStore'
import { useJobStore } from '@/stores/jobStore'
import { useMachineStore } from '@/stores/machineStore'

import { catalogueService } from '@/services/mock/catalogueservice'

import { mockFinishingOptions } from '@/data/productsmock'

import type { CreateJobInput } from '@/types/jobtypes'
import type { Product } from '@/types/producttypes'

import {
  createJobSchema,
  getCreateJobDefaults,
  type CreateJobFormValues,
} from '../schemas/createJobschema'

import { convertToFeet } from '../utils/jobDimensions'

export function useCreateJob() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const preselectedCustomerId = searchParams.get('customerId') ?? ''

  const user = useAuthStore((state) => state.user)

  const createJob = useJobStore(
    (state) => state.createJob,
  )

  const machines = useMachineStore(
    (state) => state.machines,
  )

  const [submitError, setSubmitError] =
    useState<string | null>(null)

  const form = useForm<CreateJobFormValues>({
    resolver: zodResolver(createJobSchema),
    defaultValues: {
      ...getCreateJobDefaults(),
      ...(preselectedCustomerId ? { customerId: preselectedCustomerId } : {}),
    },
    mode: 'onChange',
  })

  const values = useWatch({
    control: form.control,
  }) as CreateJobFormValues

  const customers = useCustomersCatalogue()

  const products = catalogueService
    .getProducts()
    .filter((product) => product.isActive)

  const operators = catalogueService
    .getOperators()
    .filter((operator) => operator.isActive)

  const availableMachines = machines.filter(
    (machine) =>
      machine.isActive &&
      machine.availability === 'available',
  )

  const selectedCustomer = customers.find(
    (customer) => customer.id === values.customerId,
  )

  const selectedProduct = products.find(
    (product) => product.id === values.productId,
  )

  const selectedMachine = availableMachines.find(
    (machine) => machine.id === values.machineId,
  )

  const selectedOperator = operators.find(
    (operator) =>
      operator.id ===
      (values.operatorId ||
        selectedMachine?.assignedOperatorId),
  )

  const selectedFinishingOptions =
    mockFinishingOptions.filter((option) =>
      values.finishingOptionIds.includes(option.id),
    )

  const widthFt = convertToFeet(
    values.width,
    values.unit,
  )

  const heightFt = convertToFeet(
    values.height,
    values.unit,
  )

  const machineWidthWarning = Boolean(
    selectedMachine?.maxPrintWidthFt &&
      widthFt > 0 &&
      heightFt > 0 &&
      Math.min(widthFt, heightFt) >
        selectedMachine.maxPrintWidthFt,
  )

  function selectProduct(product: Product) {
    form.setValue('productId', product.id, {
      shouldDirty: true,
      shouldValidate: true,
    })

    form.setValue(
      'requiresDimensions',
      product.measurementUnit === 'sqft',
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    )
  }

  function selectMachine(machineId: string) {
    form.setValue('machineId', machineId, {
      shouldDirty: true,
      shouldValidate: true,
    })

    form.setValue('operatorId', '', {
      shouldDirty: true,
      shouldValidate: true,
    })
  }

  function resetForm() {
    form.reset(getCreateJobDefaults())
    setSubmitError(null)
  }

  async function submitJob(data: CreateJobFormValues) {
    setSubmitError(null)

    if (
      !user ||
      !user.isActive ||
      !['super_admin', 'admin'].includes(user.role)
    ) {
      setSubmitError(
        'You do not have permission to create jobs.',
      )

      return
    }

    const customer = customers.find(
      (item) => item.id === data.customerId,
    )

    const product = products.find(
      (item) => item.id === data.productId,
    )

    if (!customer || !product) {
      setSubmitError(
        'Select a valid active customer and product.',
      )

      return
    }

    if (
      product.measurementUnit === 'sqft' &&
      (data.width <= 0 || data.height <= 0)
    ) {
      setSubmitError(
        'Print dimensions are required for this product.',
      )

      return
    }

    const machine = availableMachines.find(
      (item) => item.id === data.machineId,
    )

    if (data.machineId && !machine) {
      setSubmitError(
        'The selected machine is no longer available.',
      )

      return
    }

    const operatorId =
      data.operatorId ||
      machine?.assignedOperatorId ||
      null

    if (
      operatorId &&
      !operators.some(
        (operator) => operator.id === operatorId,
      )
    ) {
      setSubmitError(
        'The selected operator is unavailable.',
      )

      return
    }

    if (machine && !operatorId) {
      setSubmitError(
        'Select an operator for the assigned machine.',
      )

      return
    }

    const finishingOptions = mockFinishingOptions.filter(
      (option) =>
        data.finishingOptionIds.includes(option.id),
    )

    const input: CreateJobInput = {
      customerId: data.customerId,
      productId: data.productId,

      title: data.title.trim(),

      description:
        data.description.trim() || undefined,

      quantity: data.quantity,

      dimensions:
        data.width > 0 && data.height > 0
          ? {
              width: data.width,
              height: data.height,
              unit: data.unit,
            }
          : undefined,

      finishingOptions,

      priority: data.priority,

      machineId: machine?.id ?? null,
      operatorId,

      dueDate: data.dueDate,

      notes: data.notes.trim() || undefined,

      createdBy: user.id,
    }

    try {
      await createJob(input)

      toast.success('Production job created successfully.')

      navigate('/jobs')
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Unable to create the production job.',
      )
    }
  }

  return {
    user,
    form,
    values,

    customers,
    products,
    operators,
    availableMachines,

    finishingOptions: mockFinishingOptions,

    selectedCustomer,
    selectedProduct,
    selectedMachine,
    selectedOperator,
    selectedFinishingOptions,

    machineWidthWarning,

    submitError,

    selectProduct,
    selectMachine,
    resetForm,

    onSubmit: form.handleSubmit(
      submitJob,
      () => {
        toast.error(
          'Please review the required fields.',
        )
      },
    ),
  }
}