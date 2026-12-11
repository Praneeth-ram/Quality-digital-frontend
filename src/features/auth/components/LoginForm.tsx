import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import {
  ArrowRight,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  LoaderCircle,
  AlertCircle,
  ShieldCheck,
  UserRound,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import { useAuthStore } from '@/stores/authStore'
import { mockUsers } from '@/data/usersmock'
import { useNavigate } from 'react-router-dom'

import {
  loginSchema,
  type LoginFormValues,
} from '@/features/auth/schemas/loginschema'

export default function LoginForm() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)

  const login = useAuthStore((state) => state.login)
  const isLoading = useAuthStore((state) => state.isLoading)
  const error = useAuthStore((state) => state.error)
  const clearError = useAuthStore((state) => state.clearError)

  const demoOwner = mockUsers.find(
    (user) => user.role === 'super_admin' && user.isActive,
  )

  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),

    defaultValues: {
      email: '',
      password: '',
    },
  })

  async function onSubmit(values: LoginFormValues) {
    const success = await login(values)
    if (success) navigate('/dashboard', { replace: true })
  }

  async function handleDemoLogin() {
    if (!demoOwner || isLoading) {
      return
    }

    clearError()
    clearErrors()

    setValue('email', demoOwner.email)
    setValue('password', demoOwner.password)

    const success = await login({
      email: demoOwner.email,
      password: demoOwner.password,
    })
    if (success) navigate('/dashboard', { replace: true })
  }

  return (
    <div className="w-full space-y-7">
      {/* Heading */}
      <div className="space-y-2.5">
        <p className="text-sm font-semibold tracking-[0.18em] text-[#267d68] uppercase">
          Workspace access
        </p>

        <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-[46px]">
          Welcome <span className="text-[#e96532]">back.</span>
        </h1>

        <p id="login-description" className="text-base leading-relaxed text-muted-foreground">
          Sign in to manage your print jobs, production
          and business operations.
        </p>
      </div>

      {/* Login form */}
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        aria-describedby="login-description"
        className="space-y-5"
      >
        {/* Authentication error */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-lg border border-error/20 bg-error-background p-3 text-error"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />

            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Email */}
        <div className="space-y-2">
          <Label htmlFor="email">
            Email address
          </Label>

          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              id="email"
              type="email"
              autoComplete="username"
              placeholder="Enter your email address"
              disabled={isLoading}
              aria-invalid={!!errors.email}
              aria-describedby={
                errors.email ? 'email-error' : undefined
              }
              className="h-12 bg-card pl-10 text-base focus-visible:border-[#267d68] focus-visible:ring-[#267d68]/20"
              {...register('email', {
                onChange: clearError,
              })}
            />
          </div>

          {errors.email && (
            <p
              id="email-error"
              className="text-xs text-error"
            >
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-2">
          <Label htmlFor="password">
            Password
          </Label>

          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              disabled={isLoading}
              aria-invalid={!!errors.password}
              aria-describedby={
                errors.password
                  ? 'password-error'
                  : undefined
              }
              className="h-12 bg-card pr-12 pl-10 text-base focus-visible:border-[#267d68] focus-visible:ring-[#267d68]/20"
              {...register('password', {
                onChange: clearError,
              })}
            />

            <button
              type="button"
              aria-label={
                showPassword
                  ? 'Hide password'
                  : 'Show password'
              }
              aria-pressed={showPassword}
              className="absolute top-1/2 right-3 flex size-7 -translate-y-1/2 items-center justify-center rounded text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-[#267d68]/30"
              onClick={() =>
                setShowPassword((previous) => !previous)
              }
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>

          {errors.password && (
            <p
              id="password-error"
              className="text-xs text-error"
            >
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Submit */}
        <Button
          type="submit"
          disabled={isLoading}
          className="group relative h-12 w-full justify-center rounded-xl bg-[#094b39] px-4 text-base font-semibold text-white hover:bg-[#073d30] focus-visible:ring-2 focus-visible:ring-[#267d68]/30"
        >
          {isLoading ? (
            <>
              Signing in...
              <LoaderCircle className="absolute right-4 size-4 animate-spin" />
            </>
          ) : (
            <>
              Sign in to workspace
              <ArrowRight className="absolute right-4 size-4" />
            </>
          )}
        </Button>
      </form>

      {/* Divider */}
      <div className="flex items-center gap-4">
        <div className="h-px flex-1 bg-border" />

        <span className="text-xs text-muted-foreground">
          Demo workspace
        </span>

        <div className="h-px flex-1 bg-border" />
      </div>

      {/* Demo access */}
      <div className="space-y-3 rounded-xl border border-[#cfe2d8] bg-[#e4f2ec]/45 p-4">
        <div className="flex items-start gap-3">
          <div className="flex size-[52px] shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <UserRound className="size-7" />
          </div>

          <div className="space-y-1">
            <p className="text-lg font-semibold">
              Explore the workspace
            </p>

            <p className="text-sm leading-relaxed text-muted-foreground">
              Preview the production workspace without
              entering credentials manually.
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={isLoading || !demoOwner}
          onClick={handleDemoLogin}
          className="h-11 w-full text-base font-semibold"
        >
          Continue as Super Admin
          <ArrowRight className="size-4" />
        </Button>
      </div>

      {/* Security notice */}
      <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="size-[18px]" />
        Authorized personnel only
      </div>
    </div>
  )
}
