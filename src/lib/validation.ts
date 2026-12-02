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
