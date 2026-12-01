import { describe, expect, it } from 'vitest'
import { getLevels } from '../lib/priceLevels'

describe('getLevels', () => {
  it('splits 24 hourly prices evenly across the three non-negative levels', () => {
    const prices = Array.from({ length: 24 }, (_, hour) => hour)

    expect(getLevels(prices)).toEqual([
      ...Array<'cheap'>(8).fill('cheap'),
      ...Array<'mid'>(8).fill('mid'),
      ...Array<'expensive'>(8).fill('expensive'),
    ])
  })

  it('marks negative prices separately without changing the input order', () => {
    expect(getLevels([3, -1, 0, 2, 1])).toEqual([
      'expensive',
      'negative',
      'cheap',
      'mid',
      'cheap',
    ])
  })

  it('returns an empty array for empty input', () => {
    expect(getLevels([])).toEqual([])
  })
})
