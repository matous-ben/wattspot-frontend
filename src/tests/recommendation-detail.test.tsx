import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getPrices } from '../data/api'
import { RecommendationDetailPage } from '../pages/RecommendationDetailPage'
import { AppProvider } from '../state/AppProvider'
import type { Appliance, DayPrices, User } from '../types'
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

function renderDetail(
  id: string,
  appliances: Appliance[] = [washingMachine],
  initialEntry = `/recommendations/${id}`,
  user: User | null = null,
) {
  window.localStorage.setItem(
    'wattspot',
    JSON.stringify({ user, appliances, theme: 'dark' }),
  )

  return render(
    <AppProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route
            path="/recommendations/:id"
            element={<RecommendationDetailPage />}
          />
          <Route
            path="/recommendations"
            element={<p>Všechna doporučení</p>}
          />
          <Route path="/appliances" element={<p>Spotřebiče</p>} />
        </Routes>
      </MemoryRouter>
    </AppProvider>,
  )
}

describe('RecommendationDetailPage', () => {
  it('shows the recommended window and price metrics', async () => {
    renderDetail('washer-1')

    expect(
      await screen.findByRole('heading', { name: 'Nejvýhodnější čas' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', {
        name: 'Doporučené okno 01:00 až 03:00',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('Průměrná cena okna')).toBeInTheDocument()
    expect(screen.getByText('Cena teď')).toBeInTheDocument()
    expect(screen.getByText('Ušetříš zhruba 14 Kč')).toBeInTheDocument()
  })

  it('shows the mock PV coverage metric when the user has configured PV', async () => {
    renderDetail(
      'washer-1',
      [washingMachine],
      '/recommendations/washer-1',
      {
        email: 'fve@example.cz',
        hasPv: true,
        postalCode: '50003',
        pv: { kwp: 8, orientation: 'south', tiltDeg: 35 },
      },
    )

    expect(
      await screen.findByText('Modelový odhad pokrytí FVE'),
    ).toBeInTheDocument()
    expect(screen.getByText('%')).toBeInTheDocument()
    expect(screen.getByText('0')).toBeInTheDocument()
  })

  it('shows not-found for an unknown appliance and links back to the list', async () => {
    renderDetail('missing')

    expect(
      await screen.findByRole('heading', {
        name: 'Doporučení nebylo nalezeno',
      }),
    ).toBeInTheDocument()
    fireEvent.click(
      screen.getByRole('button', { name: 'Zobrazit všechna doporučení' }),
    )
    expect(screen.getByText('Všechna doporučení')).toBeInTheDocument()
  })

  it('shows not-found for a disabled appliance', async () => {
    renderDetail('washer-1', [{ ...washingMachine, enabled: false }])

    expect(
      await screen.findByRole('heading', {
        name: 'Doporučení nebylo nalezeno',
      }),
    ).toBeInTheDocument()
  })

  it('shows the loading skeleton while prices are pending', async () => {
    vi.mocked(getPrices).mockReturnValue(new Promise(() => {}))
    renderDetail('washer-1')

    expect(
      await screen.findByRole('status', {
        name: 'Načítá se detail doporučení',
      }),
    ).toBeInTheDocument()
  })

  it('retries a simulated error and announces success', async () => {
    vi.mocked(getPrices)
      .mockRejectedValueOnce(new Error('Simulated price API failure'))
      .mockResolvedValueOnce(todayPrices)
    renderDetail('washer-1', [washingMachine], '/recommendations/washer-1?error=1')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Ceny se nepodařilo načíst.',
    )
    expect(getPrices).toHaveBeenCalledWith('today', { simulateError: true })
    fireEvent.click(screen.getByRole('button', { name: 'Zkusit znovu' }))

    expect(await screen.findByText('Ceny se podařilo načíst.'))
      .toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { name: 'Nejvýhodnější čas' }),
    ).toBeInTheDocument()
    expect(getPrices).toHaveBeenLastCalledWith('today', {
      simulateError: false,
    })
  })
})
