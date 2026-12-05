import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { PriceChart } from '../components/domain/PriceChart'
import priceFixtures from '../data/prices.json'
import pvForecast from '../data/pv-forecast.json'
import { getLevels } from '../lib/priceLevels'

afterEach(cleanup)

describe('PriceChart', () => {
  it('renders 24 accessible hourly bars and a current-hour marker', () => {
    const points = priceFixtures.today.points
    const levels = getLevels(points.map(({ price }) => price))

    render(<PriceChart points={points} levels={levels} nowHour={12} />)

    expect(screen.getAllByRole('button')).toHaveLength(24)
    expect(
      screen.getByRole('button', {
        name: '00:00, 2,45 Kč/kWh, Drahá',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('Teď')).toBeInTheDocument()
  })

  it('announces negative prices and shows selected hour details', () => {
    const points = priceFixtures.tomorrow.points
    const levels = getLevels(points.map(({ price }) => price))

    render(<PriceChart points={points} levels={levels} />)

    const negativePrice = screen.getByRole('button', {
      name: '10:00, -0,04 Kč/kWh, Záporná',
    })
    fireEvent.click(negativePrice)

    expect(negativePrice).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('-0,04 Kč/kWh')).toBeInTheDocument()
    expect(screen.getAllByText('Záporná')).toHaveLength(2)
  })

  it('renders negative prices below the visible zero axis', () => {
    const points = priceFixtures.tomorrow.points
    const levels = getLevels(points.map(({ price }) => price))

    render(<PriceChart points={points} levels={levels} />)

    const negativeBar = screen
      .getByRole('button', { name: '11:00, -0,12 Kč/kWh, Záporná' })
      .querySelector('span')
    const positiveBar = screen
      .getByRole('button', { name: '20:00, 2,53 Kč/kWh, Drahá' })
      .querySelector('span')

    expect(negativeBar).not.toBeNull()
    expect(positiveBar).not.toBeNull()
    expect(Number.parseFloat(negativeBar!.style.top)).toBeGreaterThan(90)
    expect(Number.parseFloat(negativeBar!.style.height)).toBeGreaterThan(0)
    expect(Number.parseFloat(positiveBar!.style.top)).toBeLessThan(90)
  })

  it('renders a compact, non-interactive chart with a mock solar curve', () => {
    const points = priceFixtures.today.points
    const levels = getLevels(points.map(({ price }) => price))
    const production = pvForecast.profiles.south.map(({ hour, kwPerKwp }) => ({
      hour,
      kw: kwPerKwp * 8,
    }))

    const { container } = render(
      <PriceChart
        points={points}
        levels={levels}
        nowHour={12}
        production={production}
        compact
      />,
    )

    expect(
      screen.getByRole('img', {
        name: 'Hodinové ceny elektřiny a odhad výroby FVE',
      }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByText('Ceny po hodinách')).not.toBeInTheDocument()
    expect(container.querySelector('polyline')).toHaveClass('stroke-solar')
    expect(screen.getByText('Teď')).toBeInTheDocument()
  })
})
