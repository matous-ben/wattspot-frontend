import '@testing-library/jest-dom/vitest'
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { DashboardPage } from '../pages/DashboardPage'
import priceFixtures from '../data/prices.json'
import { AppProvider } from '../state/AppProvider'
import type { Appliance, DayPrices, User } from '../types'
import { getPrices } from '../data/api'
import { installLocalStorageMock } from './mockStorage'

vi.mock('../data/api', () => ({
  getPrices: vi.fn(),
}))

const user: User = {
  email: 'student@example.cz',
  hasPv: false,
  postalCode: '50003',
}

const washingMachine: Appliance = {
  id: 'washer-1',
  name: 'Pračka',
  powerKw: 2,
  durationH: 2,
  enabled: true,
  icon: 'washing-machine',
}

const recommendationPrices: DayPrices = {
  date: '2026-11-26',
  points: [
    { hour: 0, price: 5 },
    { hour: 1, price: 1 },
    { hour: 2, price: 2 },
    { hour: 3, price: 4 },
  ],
}

afterEach(() => {
  cleanup()
  window.localStorage.clear()
  vi.resetAllMocks()
  vi.useRealTimers()
})

beforeEach(() => {
  installLocalStorageMock()
  vi.setSystemTime(new Date(2026, 10, 26, 0))
})

function renderDashboard(
  initialEntry = '/dashboard',
  appliances: Appliance[] = [],
  profile: User | null = null,
) {
  window.localStorage.setItem(
    'wattspot',
    JSON.stringify({ user: profile, appliances, theme: 'dark' }),
  )

  return render(
    <AppProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/appliances" element={<h1>Spotřebiče</h1>} />
        </Routes>
      </MemoryRouter>
    </AppProvider>,
  )
}

describe('DashboardPage', () => {
  it('shows a skeleton while prices load, then renders the chart', async () => {
    let resolveRequest!: (prices: DayPrices | null) => void
    vi.mocked(getPrices).mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve
      }),
    )

    renderDashboard()

    expect(
      screen.getByRole('status', { name: 'Načítají se ceny' }),
    ).toBeInTheDocument()

    await waitFor(() => expect(getPrices).toHaveBeenCalled())
    await act(async () => resolveRequest(priceFixtures.today))

    expect(
      await screen.findByRole('region', {
        name: 'Hodinové ceny elektřiny',
      }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('button')).toHaveLength(24)
  })

  it('shows an empty state when the selected day has no points', async () => {
    vi.mocked(getPrices).mockResolvedValue({
      date: '2026-11-26',
      points: [],
    })

    renderDashboard()

    expect(
      await screen.findByText(
        'Pro tento den zatím nemáme žádné hodinové ceny.',
      ),
    ).toBeInTheDocument()
  })

  it('shows the appliance recommendation with the highest estimated saving', async () => {
    vi.mocked(getPrices).mockResolvedValue(recommendationPrices)
    const heater: Appliance = {
      id: 'heater-1',
      name: 'Topení',
      powerKw: 4,
      durationH: 2,
      enabled: true,
      icon: 'zap',
    }

    renderDashboard('/dashboard', [washingMachine, heater], user)

    expect(await screen.findByRole('heading', { name: 'Topení' }))
      .toBeInTheDocument()
    expect(screen.getByText('Ušetříš zhruba 28 Kč')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Pračka' }))
      .not.toBeInTheDocument()
  })

  it('shows the model PV production curve only for a profile with PV', async () => {
    vi.mocked(getPrices).mockResolvedValue(recommendationPrices)
    renderDashboard('/dashboard', [], {
      ...user,
      hasPv: true,
      pv: { kwp: 8, orientation: 'south', tiltDeg: 35 },
    })

    expect(
      await screen.findByRole('region', {
        name: 'Hodinové ceny elektřiny a odhad výroby FVE',
      }),
    ).toBeInTheDocument()
  })

  it('offers to add an appliance when the profile has no appliances', async () => {
    vi.mocked(getPrices).mockResolvedValue(recommendationPrices)
    renderDashboard('/dashboard', [], user)

    expect(
      await screen.findByRole('heading', { name: 'Zatím tu nic není' }),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Přidat spotřebič' }))
    expect(await screen.findByRole('heading', { name: 'Spotřebiče' }))
      .toBeInTheDocument()
  })

  it('explains when enabled appliances have no cheaper time window', async () => {
    vi.mocked(getPrices).mockResolvedValue({
      ...recommendationPrices,
      points: recommendationPrices.points.map((point) => ({
        ...point,
        price: 5,
      })),
    })
    renderDashboard('/dashboard', [washingMachine], user)

    expect(
      await screen.findByRole('heading', {
        name: 'Žádné doporučení nenalezeno',
      }),
    ).toBeInTheDocument()
  })

  it('lets the empty state be previewed in the browser and retry back to prices', async () => {
    vi.mocked(getPrices).mockResolvedValue(priceFixtures.today)

    renderDashboard('/dashboard?empty=1')

    expect(
      screen.getByText('Pro tento den zatím nemáme žádné hodinové ceny.'),
    ).toBeInTheDocument()
    expect(getPrices).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Načíst znovu' }))

    expect(
      await screen.findByRole('region', {
        name: 'Hodinové ceny elektřiny',
      }),
    ).toBeInTheDocument()
    expect(getPrices).toHaveBeenCalledWith('today', {
      simulateError: false,
    })
    expect(screen.queryByText('Ceny se podařilo načíst.')).not.toBeInTheDocument()
  })

  it('shows unavailable tomorrow prices and can switch back to today', async () => {
    vi.mocked(getPrices)
      .mockResolvedValueOnce(priceFixtures.today)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(priceFixtures.today)

    renderDashboard()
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

  it('recovers from the URL error demo and shows a success toast after retry', async () => {
    vi.mocked(getPrices)
      .mockRejectedValueOnce(new Error('Simulated price API failure'))
      .mockResolvedValueOnce(priceFixtures.today)

    renderDashboard('/dashboard?error=1')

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
    expect(getPrices).toHaveBeenLastCalledWith('today', {
      simulateError: false,
    })
  })

  it('shows the error state and can retry a rejected request', async () => {
    vi.mocked(getPrices)
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce(priceFixtures.today)

    renderDashboard()
    expect(
      await screen.findByText(
        'Ceny se nepodařilo načíst. Zkontroluj připojení a zkus to znovu.',
      ),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Zkusit znovu' }))

    expect(
      await screen.findByRole('region', {
        name: 'Hodinové ceny elektřiny',
      }),
    ).toBeInTheDocument()
    expect(
      await screen.findByText('Ceny se podařilo načíst.'),
    ).toBeInTheDocument()
  })
})
