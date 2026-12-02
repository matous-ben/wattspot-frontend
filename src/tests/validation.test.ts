import { describe, expect, it } from 'vitest'
import {
  validateApplianceName,
  validateDurationH,
  validatePowerKw,
} from '../lib/validation'

describe('appliance validation', () => {
  it('requires a trimmed name between 1 and 30 characters', () => {
    expect(validateApplianceName(' Pračka ')).toBeNull()
    expect(validateApplianceName('   ')).toBe(
      'Zadej název o délce 1 až 30 znaků.',
    )
    expect(validateApplianceName('a'.repeat(31))).toBe(
      'Zadej název o délce 1 až 30 znaků.',
    )
  })

  it('accepts power from 0.1 to 10 kW', () => {
    expect(validatePowerKw(0.1)).toBeNull()
    expect(validatePowerKw(10)).toBeNull()
    expect(validatePowerKw(0)).toBe('Zadej příkon mezi 0,1 a 10 kW.')
    expect(validatePowerKw(10.1)).toBe('Zadej příkon mezi 0,1 a 10 kW.')
    expect(validatePowerKw(Number.NaN)).toBe(
      'Zadej příkon mezi 0,1 a 10 kW.',
    )
  })

  it('accepts cycle duration from 1 to 12 hours', () => {
    expect(validateDurationH(1)).toBeNull()
    expect(validateDurationH(12)).toBeNull()
    expect(validateDurationH(0)).toBe('Zadej délku mezi 1 a 12 hodinami.')
    expect(validateDurationH(13)).toBe('Zadej délku mezi 1 a 12 hodinami.')
  })
})
