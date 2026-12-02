import {
  Navigate,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom'

import AuthLayout from '@/layouts/AuthLayout'
import AppLayout from '@/layouts/AppLayout'
import ProtectedRoute from '@/routes/ProtectedRoute'

import LoginPage from '@/features/auth/pages/LoginPage'
import OwnerDashboard from '@/features/dashboard/pages/OwnerDashboard'
import JobsPage from '@/features/jobs/pages/JobsPage'
import CreateJobPage from '@/features/jobs/pages/CreateJobPage'
import ProductionFloorPage from '@/features/production/pages/ProductionFloorPage'
import DeliveriesPage from '@/features/delivery/pages/DeliveriesPage'
import CustomersPage from '@/features/customers/pages/CustomersPage'
import CustomerDetailsPage from '@/features/customers/pages/CustomerDetailsPage'
import InventoryPage from '@/features/inventory/pages/InventoryPage'
import PricingPage from '@/features/pricing/pages/PricingPage'
import InvoicesPage from '@/features/billing/pages/InvoicesPage'
import PaymentsPage from '@/features/payments/pages/PaymentsPage'
import LedgerPage from '@/features/ledger/pages/LedgerPage'
import ReportsPage from '@/features/reports/pages/ReportsPage'
import ActivityPage from '@/features/activity/pages/ActivityPage'
import TeamPage from '@/features/team/pages/TeamPage'
import SettingsPage from '@/features/settings/pages/SettingsPage'
import RoleDashboard from '@/features/dashboard/pages/RoleDashboard'

import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/authStore'

function UnauthorizedPage() {
  const logout = useAuthStore(
    (state) => state.logout,
  )

  const navigate = useNavigate()

  function handleLogout() {
    logout()

    navigate('/login', {
      replace: true,
    })
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-4xl font-bold">
        403
      </h1>

      <h2 className="text-xl">
        Access denied
      </h2>

      <p className="text-muted-foreground">
        You do not have permission to access
        this workspace.
      </p>

      <Button onClick={handleLogout}>
        Return to Login
      </Button>
    </main>
  )
}

function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-4xl font-bold">
        404
      </h1>

      <h2 className="text-xl">
        Page not found
      </h2>

      <p className="text-muted-foreground">
        The requested page does not exist.
      </p>

      <Button onClick={() => navigate('/')}>
        Return to Home
      </Button>
    </main>
  )
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate to="/dashboard" replace />
        }
      />

      {/* Public authentication routes */}

      <Route element={<AuthLayout />}>
        <Route
          path="/login"
          element={<LoginPage />}
        />
      </Route>

      {/* All authenticated workspaces */}

      <Route
        element={
          <ProtectedRoute
            allowedRoles={[
              'super_admin',
              'admin',
              'operator',
            ]}
          />
        }
      >
        <Route element={<AppLayout />}>
          <Route
            path="/dashboard"
            element={<RoleDashboard />}
          />

          <Route
            path="/production"
            element={<ProductionFloorPage />}
          />

          <Route
            path="/activity"
            element={<ActivityPage />}
          />
        </Route>
      </Route>

      {/* Super Admin routes */}

      <Route
        element={
          <ProtectedRoute
            allowedRoles={['super_admin']}
          />
        }
      >
        <Route element={<AppLayout />}>
          <Route
            path="/owner-dashboard"
            element={<OwnerDashboard />}
          />

          <Route
            path="/inventory"
            element={<InventoryPage />}
          />

          <Route
            path="/pricing"
            element={<PricingPage />}
          />

          <Route
            path="/invoices"
            element={<InvoicesPage />}
          />

          <Route
            path="/payments"
            element={<PaymentsPage />}
          />

          <Route
            path="/ledger"
            element={<LedgerPage />}
          />

          <Route
            path="/reports"
            element={<ReportsPage />}
          />

          <Route
            path="/team"
            element={<TeamPage />}
          />

          <Route
            path="/settings"
            element={<SettingsPage />}
          />
        </Route>
      </Route>

      {/* Super Admin and Admin routes */}

      <Route
        element={
          <ProtectedRoute
            allowedRoles={[
              'super_admin',
              'admin',
            ]}
          />
        }
      >
        <Route element={<AppLayout />}>
          <Route
            path="/jobs"
            element={<JobsPage />}
          />

          <Route
            path="/jobs/create"
            element={<CreateJobPage />}
          />

          <Route
            path="/deliveries"
            element={<DeliveriesPage />}
          />

          <Route
            path="/customers"
            element={<CustomersPage />}
          />

          <Route
            path="/customers/:customerId"
            element={<CustomerDetailsPage />}
          />
        </Route>
      </Route>

      {/* Error routes */}

      <Route
        path="/unauthorized"
        element={<UnauthorizedPage />}
      />

      <Route
        path="*"
        element={<NotFoundPage />}
      />
    </Routes>
  )
}