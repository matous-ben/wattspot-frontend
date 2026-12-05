import type {
  Appliance,
  PricePoint,
  PvPoint,
  Recommendation,
} from '../types'

export type BestWindow = {
  startHour: number
  endHour: number
  avgPrice: number
}

export function bestWindow(
  prices: number[],
  durationH: number,
): BestWindow | null {
  if (
    !Number.isInteger(durationH) ||
    durationH < 1 ||
    durationH > prices.length ||
    !prices.every(Number.isFinite)
  ) {
    return null
  }

  let best: BestWindow | null = null

  for (let startHour = 0; startHour + durationH <= prices.length; startHour++) {
    const windowPrices = prices.slice(startHour, startHour + durationH)
    const avgPrice =
      windowPrices.reduce((sum, price) => sum + price, 0) / durationH

    if (!best || avgPrice < best.avgPrice) {
      best = {
        startHour,
        endHour: startHour + durationH,
        avgPrice,
      }
    }
  }

  return best
}

export function getRecommendations(
  points: PricePoint[],
  appliances: Appliance[],
  currentHour: number,
  pvProduction?: PvPoint[],
): Recommendation[] {
  const orderedPoints = [...points].sort((a, b) => a.hour - b.hour)
  const nowPrice = orderedPoints.find(
    ({ hour }) => hour === currentHour,
  )?.price

  if (nowPrice === undefined) return []

  const prices = orderedPoints.map(({ price }) => price)
  const recommendations: Recommendation[] = []

  for (const appliance of appliances) {
    if (!appliance.enabled) continue

    const window = bestWindow(prices, appliance.durationH)
    if (!window) continue

    const savingKc =
      (nowPrice - window.avgPrice) *
      appliance.powerKw *
      appliance.durationH

    if (savingKc <= 0) continue

    const windowProduction = pvProduction?.filter(
      ({ hour }) => hour >= window.startHour && hour < window.endHour,
    )
    const pvCoverPct =
      windowProduction?.length === appliance.durationH
        ? Math.min(
            100,
            Math.round(
              (windowProduction.reduce((sum, point) => sum + point.kw, 0) /
                appliance.durationH /
                appliance.powerKw) *
                100,
            ),
          )
        : undefined

    recommendations.push({
      applianceId: appliance.id,
      startHour: window.startHour,
      endHour: window.endHour,
      avgPrice: window.avgPrice,
      nowPrice,
      savingKc,
      ...(pvCoverPct === undefined ? {} : { pvCoverPct }),
    })
  }

  return recommendations
}
