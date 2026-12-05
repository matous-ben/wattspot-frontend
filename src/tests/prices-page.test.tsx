import '@testing-library/jest-dom/vitest'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getPrices } from '../data/api'
import priceFixtures from '../data/prices.json'
import { PricesPage } from '../pages/PricesPage'
import type { DayPrices } from '../types'

vi.mock('../data/api', () => ({
  getPrices: vi.fn(),
}))

beforeEach(() => {
  vi.setSystemTime(new Date(2026, 10, 26, 13))
  vi.mocked(getPrices).mockResolvedValue(priceFixtures.today)
})

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
  vi.useRealTimers()
})

function renderPricesPage(initialEntry = '/prices') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/prices" element={<PricesPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('PricesPage', () => {
  it('shows a loading skeleton while prices are pending', () => {
    vi.mocked(getPrices).mockReturnValue(new Promise(() => {}))
    renderPricesPage()

    expect(
      screen.getByRole('status', { name: 'Načítají se ceny' }),
    ).toBeInTheDocument()
  })

  it('renders the chart and five cheapest hours in ascending order', async () => {
    renderPricesPage()

    expect(
      await screen.findByRole('region', {
        name: 'Hodinové ceny elektřiny',
      }),
    ).toBeInTheDocument()

    const cheapestHours = screen.getByRole('list', {
      name: 'Pět nejlevnějších hodin',
    })
    expect(within(cheapestHours).getAllByRole('listitem')).toHaveLength(5)
    expect(
      within(cheapestHours)
        .getAllByRole('listitem')
        .map((row) => row.querySelector('span')?.textContent),
    ).toEqual(['15:00', '14:00', '16:00', '13:00', '12:00'])
  })

  it('switches days and sorts negative prices among the cheapest hours', async () => {
    vi.setSystemTime(new Date(2026, 10, 26, 14))
    vi.mocked(getPrices)
      .mockResolvedValueOnce(priceFixtures.today)
      .mockResolvedValueOnce(priceFixtures.tomorrow)
    renderPricesPage()

    await screen.findByRole('region', {
      name: 'Hodinové ceny elektřiny',
    })
    fireEvent.click(screen.getByRole('radio', { name: 'Zítra' }))

    const cheapestHours = await screen.findByRole('list', {
      name: 'Pět nejlevnějších hodin',
    })
    const rows = within(cheapestHours).getAllByRole('listitem')
    expect(rows.map((row) => row.querySelector('span')?.textContent)).toEqual([
      '11:00',
      '12:00',
      '10:00',
      '09:00',
      '13:00',
    ])
    expect(rows[0]).toHaveTextContent('-0,12 Kč/kWh')
    expect(getPrices).toHaveBeenLastCalledWith('tomorrow', {
      simulateError: false,
    })
  })

  it('shows an empty state when the selected day has no prices', async () => {
    const emptyPrices: DayPrices = {
      date: '2026-11-26',
      points: [],
    }
    vi.mocked(getPrices).mockResolvedValue(emptyPrices)
    renderPricesPage()

    expect(
      await screen.findByText('Pro tento den zatím nemáme žádné hodinové ceny.'),
    ).toBeInTheDocument()
  })

  it('explains unavailable tomorrow prices and can switch back to today', async () => {
    vi.mocked(getPrices)
      .mockResolvedValueOnce(priceFixtures.today)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(priceFixtures.today)
    renderPricesPage()

    await screen.findByRole('region', {
      name: 'Hodinové ceny elektřiny',
    })
    fireEvent.click(screen.getByRole('radio', { name: 'Zítra' }))
    expect(
      await screen.findByText('OTE je zveřejňuje obvykle odpoledne.'),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Zobrazit dnešek' }))
    expect(
      await screen.findByRole('region', {
        name: 'Hodinové ceny elektřiny',
      }),
    ).toBeInTheDocument()
    expect(getPrices).toHaveBeenLastCalledWith('today', {
      simulateError: false,
    })
  })

  it('recovers from a rejected URL-demo request and shows a success toast', async () => {
    vi.mocked(getPrices)
      .mockRejectedValueOnce(new Error('Simulated price API failure'))
      .mockResolvedValueOnce(priceFixtures.today)
    renderPricesPage('/prices?error=1')

    expect(
      await screen.findByText(
        'Ceny se nepodařilo načíst. Zkontroluj připojení a zkus to znovu.',
      ),
    ).toBeInTheDocument()
    expect(getPrices).toHaveBeenCalledWith('today', { simulateError: true })

    fireEvent.click(screen.getByRole('button', { name: 'Zkusit znovu' }))
    expect(
      await screen.findByText('Ceny se podařilo načíst.'),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('region', {
        name: 'Hodinové ceny elektřiny',
      }),
    ).toBeInTheDocument()
    expect(getPrices).toHaveBeenLastCalledWith('today', {
      simulateError: false,
    })
  })
})
