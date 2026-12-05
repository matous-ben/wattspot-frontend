import type { PvForecastPoint, PvPoint } from '../types'

export function scalePvProfile(
  profile: PvForecastPoint[],
  installedKwp: number,
): PvPoint[] {
  if (!Number.isFinite(installedKwp) || installedKwp <= 0) return []

  return profile.map(({ hour, kwPerKwp }) => ({
    hour,
    kw: kwPerKwp * installedKwp,
  }))
}
