import { describe, expect, it } from 'vitest'
import pvForecast from '../data/pv-forecast.json'
import { scalePvProfile } from '../lib/pvProduction'

describe('mock PV forecast', () => {
  it('provides 24 ordered points for every panel orientation', () => {
    for (const profile of Object.values(pvForecast.profiles)) {
      expect(profile).toHaveLength(24)
      expect(profile.map(({ hour }) => hour)).toEqual(
        Array.from({ length: 24 }, (_, hour) => hour),
      )
    }
  })

  it('scales normalized production by installed capacity', () => {
    expect(
      scalePvProfile(
        [
          { hour: 9, kwPerKwp: 0.5 },
          { hour: 10, kwPerKwp: 0.75 },
        ],
        8,
      ),
    ).toEqual([
      { hour: 9, kw: 4 },
      { hour: 10, kw: 6 },
    ])
  })

  it('returns no production for an invalid installed capacity', () => {
    expect(scalePvProfile([], 0)).toEqual([])
  })
})
