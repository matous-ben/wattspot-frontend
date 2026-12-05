import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '../../state/AppContext'
import { getOnboardingRedirect } from '../../lib/onboarding'
import { Skeleton } from '../ui/Skeleton'

export function OnboardingGuard() {
  const { state, isReady } = useApp()
  const { pathname } = useLocation()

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

  if (!state.user) return <Navigate to="/register" replace />
  if (!state.isAuthenticated) return <Navigate to="/login" replace />

  const redirect = getOnboardingRedirect(state.user, state.appliances)
  const isDoneStep = pathname === '/onboarding/done'
  const isFinishingAppliances =
    pathname === '/onboarding/appliances' &&
    state.user.onboardingStep === 'done'

  if (
    isFinishingAppliances ||
    (isDoneStep &&
      (state.user.onboardingStep === 'appliances' ||
        state.user.onboardingStep === 'done'))
  ) {
    return <Outlet />
  }
  if (!redirect) return <Navigate to="/dashboard" replace />
  if (redirect !== pathname) return <Navigate to={redirect} replace />

  return <Outlet />
}
