export function validateEmail(value: string): string | null {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
    return 'Zadej e-mail ve tvaru jmeno@email.cz.'
  }
  return null
}

export function validatePassword(value: string): string | null {
  if (value.length < 8) {
    return 'Heslo musí mít alespoň 8 znaků.'
  }
  return null
}

export function validatePostalCode(value: string): string | null {
  if (!/^\d{3}\s?\d{2}$/.test(value.trim())) {
    return 'Zadej pět číslic, např. 500 03.'
  }
  return null
}

export function validatePvKwp(value: number): string | null {
  if (!Number.isFinite(value) || value < 0.5 || value > 50) {
    return 'Zadej výkon mezi 0,5 a 50 kWp.'
  }
  return null
}

export function validateApplianceName(value: string): string | null {
  const name = value.trim()
  if (name.length < 1 || name.length > 30) {
    return 'Zadej název o délce 1 až 30 znaků.'
  }
  return null
}

export function validatePowerKw(value: number): string | null {
  if (!Number.isFinite(value) || value < 0.1 || value > 10) {
    return 'Zadej příkon mezi 0,1 a 10 kW.'
  }
  return null
}

export function validateDurationH(value: number): string | null {
  if (!Number.isFinite(value) || value < 1 || value > 12) {
    return 'Zadej délku mezi 1 a 12 hodinami.'
  }
  return null
}
