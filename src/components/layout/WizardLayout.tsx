import { Outlet, useLocation } from 'react-router-dom'
import { Card } from '../ui/Card'
import { Logo } from '../ui/Logo'
import { WizardProgress } from '../ui/WizardProgress'

const steps: Record<string, number> = {
  '/onboarding/welcome': 1,
  '/onboarding/location': 2,
  '/onboarding/pv': 3,
  '/onboarding/appliances': 4,
  '/onboarding/done': 5,
}

export function WizardLayout() {
  const { pathname } = useLocation()
  const step = steps[pathname] ?? 1

  return (
    <main className="min-h-dvh bg-app px-4 py-8 text-fg md:flex md:items-center md:justify-center md:py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <Card className="md:p-8">
          <WizardProgress step={step} className="mb-6" />
          <Outlet />
        </Card>
      </div>
    </main>
  )
}
