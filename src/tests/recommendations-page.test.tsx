import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getPrices } from '../data/api'
import { RecommendationsPage } from '../pages/RecommendationsPage'
import { AppProvider } from '../state/AppProvider'
import type { Appliance, DayPrices } from '../types'
import { installLocalStorageMock } from './mockStorage'

vi.mock('../data/api', () => ({
  getPrices: vi.fn(),
}))

const washingMachine: Appliance = {
  id: 'washer-1',
  name: 'Pračka',
  powerKw: 2,
  durationH: 2,
  enabled: true,
  icon: 'washing-machine',
}

const todayPrices: DayPrices = {
  date: '2026-11-26',
  points: [
    { hour: 0, price: 5 },
    { hour: 1, price: 1 },
    { hour: 2, price: 2 },
    { hour: 3, price: 4 },
  ],
}

beforeEach(() => {
  installLocalStorageMock()
  vi.setSystemTime(new Date(2026, 10, 26, 0))
  vi.mocked(getPrices).mockResolvedValue(todayPrices)
})

afterEach(() => {
  cleanup()
  window.localStorage.clear()
  vi.clearAllMocks()
  vi.useRealTimers()
})

function renderPage(
  appliances: Appliance[] = [],
  initialEntry = '/recommendations',
) {
  window.localStorage.setItem(
    'wattspot',
    JSON.stringify({ user: null, appliances, theme: 'dark' }),
  )

  return render(
    <AppProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/recommendations" element={<RecommendationsPage />} />
          <Route path="/appliances" element={<p>Spotřebiče</p>} />
        </Routes>
      </MemoryRouter>
    </AppProvider>,
  )
}

describe('RecommendationsPage', () => {
  it('shows skeletons while today prices are loading', async () => {
    vi.mocked(getPrices).mockReturnValue(new Promise(() => {}))
    renderPage([washingMachine])

    expect(
      await screen.findByRole('status', { name: 'Načítají se doporučení' }),
    ).toBeInTheDocument()
  })

  it('shows a recommendation card for an enabled appliance', async () => {
    renderPage([washingMachine])

    expect(await screen.findByRole('heading', { name: 'Pračka' }))
      .toBeInTheDocument()
    expect(screen.getByText('Ušetříš zhruba 14 Kč')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Zobrazit detail' }),
    ).toHaveAttribute('href', '/recommendations/washer-1')
    expect(screen.getByText('Průměrná cena 1,50 Kč/kWh')).toBeInTheDocument()
  })

  it('offers to add an appliance when none are enabled', async () => {
    renderPage([{ ...washingMachine, enabled: false }])

    expect(
      await screen.findByRole('heading', { name: 'Zatím tu nic není' }),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Přidat spotřebič' }))
    expect(screen.getByText('Spotřebiče')).toBeInTheDocument()
  })

  it('explains when enabled appliances have no positive savings', async () => {
    vi.mocked(getPrices).mockResolvedValue({
      ...todayPrices,
      points: todayPrices.points.map((point) => ({ ...point, price: 1 })),
    })
    renderPage([washingMachine])

    expect(
      await screen.findByRole('heading', {
        name: 'Žádné doporučení nenalezeno',
      }),
    ).toBeInTheDocument()
  })

  it('retries a simulated error and announces success', async () => {
    renderPage([washingMachine], '/recommendations?error=1')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Ceny se nepodařilo načíst.',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Zkusit znovu' }))

    expect(await screen.findByText('Ceny se podařilo načíst.'))
      .toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Pračka' }))
      .toBeInTheDocument()
  })

  it('shows an unavailable state if the price API returns no data', async () => {
    vi.mocked(getPrices).mockResolvedValue(null)
    renderPage([washingMachine])

    expect(
      await screen.findByRole('heading', { name: 'Ceny nejsou k dispozici' }),
    ).toBeInTheDocument()
  })
})
