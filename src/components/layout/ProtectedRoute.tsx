import { Navigate, Outlet } from 'react-router-dom'
import { getOnboardingRedirect } from '../../lib/onboarding'
import { useApp } from '../../state/AppContext'
import { Skeleton } from '../ui/Skeleton'

export function ProtectedRoute() {
  const { state, isReady } = useApp()

  if (!isReady) {
    return (
      <main className="min-h-dvh bg-app px-4 py-8">
        <Skeleton
          aria-label="Načítání profilu"
          className="mx-auto h-80 w-full max-w-md"
        />
      </main>
    )
  }

  if (!state.user) return <Navigate to="/login" replace />
  if (!state.isAuthenticated) return <Navigate to="/" replace />

  const redirect = getOnboardingRedirect(state.user, state.appliances)
  if (redirect) return <Navigate to={redirect} replace />

  return <Outlet />
}
