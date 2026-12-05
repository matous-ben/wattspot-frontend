import type { Appliance, User } from '../types'
import { validatePostalCode } from './validation'

export function getOnboardingRedirect(
  user: User | null,
  appliances: Appliance[],
): string | null {
  if (!user) return '/register'
  if (user.onboardingStep === 'pv' && !user.hasPv) {
    return '/onboarding/appliances'
  }
  if (user.onboardingStep && user.onboardingStep !== 'done') {
    return `/onboarding/${user.onboardingStep}`
  }
  if (user.onboardingStep === 'done') {
    return appliances.length === 0 ? '/onboarding/appliances' : null
  }
  if (validatePostalCode(user.postalCode)) return '/onboarding/welcome'
  if (user.hasPv && !user.pv) return '/onboarding/pv'
  if (appliances.length === 0) return '/onboarding/appliances'
  return null
}
