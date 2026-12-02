import type { Level } from '../types'

export const levelLabel: Record<Level, string> = {
  negative: 'Záporná',
  cheap: 'Levná',
  mid: 'Střední',
  expensive: 'Drahá',
}

export function getLevels(prices: number[]): Level[] {
  const sorted = prices.filter((price) => price >= 0).sort((a, b) => a - b)
  const count = sorted.length
  const low = sorted[Math.ceil(count / 3) - 1]
  const high = sorted[Math.ceil((2 * count) / 3) - 1]

  return prices.map((price) => {
    if (price < 0) return 'negative'
    if (price <= low) return 'cheap'
    if (price <= high) return 'mid'
    return 'expensive'
  })
}
