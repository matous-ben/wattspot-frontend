import { describe, expect, it } from 'vitest'
import { bestWindow, getRecommendations } from '../lib/recommend'
import type { Appliance, PricePoint } from '../types'

const washingMachine: Appliance = {
  id: 'washer-1',
  name: 'Pračka',
  powerKw: 2,
  durationH: 2,
  enabled: true,
  icon: 'washing-machine',
}

describe('bestWindow', () => {
  it('finds the cheapest contiguous window and returns its boundaries', () => {
    expect(bestWindow([5, 4, 1, 2, 8], 2)).toEqual({
      startHour: 2,
      endHour: 4,
      avgPrice: 1.5,
    })
  })

  it('keeps the first window when multiple windows have the same average', () => {
    expect(bestWindow([1, 1, 1, 1], 2)).toEqual({
      startHour: 0,
      endHour: 2,
      avgPrice: 1,
    })
  })

  it('includes negative prices when comparing windows', () => {
    expect(bestWindow([3, -4, -2, 1], 2)).toEqual({
      startHour: 1,
      endHour: 3,
      avgPrice: -3,
    })
  })

  it('returns null for invalid or impossible durations and non-finite prices', () => {
    expect(bestWindow([1, 2], 0)).toBeNull()
    expect(bestWindow([1, 2], 1.5)).toBeNull()
    expect(bestWindow([1, 2], 3)).toBeNull()
    expect(bestWindow([1, Number.NaN], 1)).toBeNull()
  })
})

describe('getRecommendations', () => {
  const points: PricePoint[] = [
    { hour: 0, price: 5 },
    { hour: 1, price: 1 },
    { hour: 2, price: 2 },
    { hour: 3, price: 4 },
  ]

  it('builds a recommendation for enabled appliances with positive savings', () => {
    const recommendation = getRecommendations(
      points,
      [washingMachine],
      0,
    )

    expect(recommendation).toEqual([
      {
        applianceId: 'washer-1',
        startHour: 1,
        endHour: 3,
        avgPrice: 1.5,
        nowPrice: 5,
        savingKc: 14,
      },
    ])
  })

  it('calculates PV coverage from production in the recommended window', () => {
    const recommendation = getRecommendations(
      points,
      [washingMachine],
      0,
      [
        { hour: 0, kw: 0 },
        { hour: 1, kw: 1 },
        { hour: 2, kw: 3 },
        { hour: 3, kw: 0 },
      ],
    )

    expect(recommendation[0].pvCoverPct).toBe(100)
  })

  it('skips disabled appliances and recommendations without positive savings', () => {
    const disabledAppliance = { ...washingMachine, enabled: false }
    const noSavingPrices = points.map((point) => ({
      ...point,
      price: 1,
    }))

    expect(
      getRecommendations(points, [disabledAppliance], 0),
    ).toEqual([])
    expect(
      getRecommendations(noSavingPrices, [washingMachine], 0),
    ).toEqual([])
  })

  it('returns no recommendations when the current hour has no price', () => {
    expect(getRecommendations(points, [washingMachine], 8)).toEqual([])
  })
})
