import priceFixtures from './prices.json'
import type { DayPrices } from '../types'

type GetPricesOptions = {
  simulateError?: boolean
}

export async function getPrices(
  day: 'today' | 'tomorrow',
  options: GetPricesOptions = {},
): Promise<DayPrices | null> {
  await new Promise<void>((resolve) => setTimeout(resolve, 800))

  if (options.simulateError) {
    throw new Error('Simulated price API failure')
  }

  if (day === 'tomorrow' && new Date().getHours() < 14) {
    return null
  }

  return priceFixtures[day]
}
