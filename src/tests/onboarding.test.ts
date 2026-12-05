import { describe, expect, it } from 'vitest'
import { getOnboardingRedirect } from '../lib/onboarding'
import type { Appliance, User } from '../types'

const user: User = {
  email: 'student@example.cz',
  hasPv: false,
  postalCode: '50003',
}

const appliance: Appliance = {
  id: 'washer-1',
  name: 'Pračka',
  powerKw: 2,
  durationH: 2,
  enabled: true,
  icon: 'washing-machine',
}

describe('getOnboardingRedirect', () => {
  it('sends users without a profile to registration', () => {
    expect(getOnboardingRedirect(null, [])).toBe('/register')
  })

  it('starts incomplete profiles at the first missing step', () => {
    expect(getOnboardingRedirect({ ...user, postalCode: '' }, [])).toBe(
      '/onboarding/welcome',
    )
    expect(
      getOnboardingRedirect(
        { ...user, hasPv: true },
        [],
      ),
    ).toBe('/onboarding/pv')
    expect(getOnboardingRedirect(user, [])).toBe('/onboarding/appliances')
  })

  it('resumes an account at its saved onboarding step', () => {
    expect(
      getOnboardingRedirect({ ...user, onboardingStep: 'location' }, []),
    ).toBe('/onboarding/location')
    expect(
      getOnboardingRedirect(
        { ...user, hasPv: true, onboardingStep: 'pv' },
        [],
      ),
    ).toBe('/onboarding/pv')
    expect(
      getOnboardingRedirect(
        { ...user, hasPv: false, onboardingStep: 'pv' },
        [],
      ),
    ).toBe('/onboarding/appliances')
  })

  it('allows a configured user with at least one appliance into the app', () => {
    expect(getOnboardingRedirect(user, [appliance])).toBeNull()
  })
})
