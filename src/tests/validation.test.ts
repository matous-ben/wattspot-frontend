import { describe, expect, it } from 'vitest'
import {
  validateEmail,
  validateApplianceName,
  validateDurationH,
  validatePassword,
  validatePowerKw,
  validatePostalCode,
  validatePvKwp,
} from '../lib/validation'

describe('account and household validation', () => {
  it('accepts a simple Czech-style e-mail and rejects invalid addresses', () => {
    expect(validateEmail('student@example.cz')).toBeNull()
    expect(validateEmail('  student@example.cz  ')).toBeNull()
    expect(validateEmail('invalid-email')).toBe(
      'Zadej e-mail ve tvaru jmeno@email.cz.',
    )
  })

  it('requires a password with at least eight characters', () => {
    expect(validatePassword('bezpecneheslo')).toBeNull()
    expect(validatePassword('kratke')).toBe(
      'Heslo musí mít alespoň 8 znaků.',
    )
  })

  it('accepts five-digit postal codes with an optional space', () => {
    expect(validatePostalCode('50003')).toBeNull()
    expect(validatePostalCode('500 03')).toBeNull()
    expect(validatePostalCode('50 003')).toBe(
      'Zadej pět číslic, např. 500 03.',
    )
  })

  it('limits PV capacity to the range from 0.5 to 50 kWp', () => {
    expect(validatePvKwp(0.5)).toBeNull()
    expect(validatePvKwp(50)).toBeNull()
    expect(validatePvKwp(0.4)).toBe('Zadej výkon mezi 0,5 a 50 kWp.')
    expect(validatePvKwp(Number.NaN)).toBe(
      'Zadej výkon mezi 0,5 a 50 kWp.',
    )
  })
})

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
