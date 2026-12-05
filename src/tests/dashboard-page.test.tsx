import '@testing-library/jest-dom/vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { DashboardPage } from '../pages/DashboardPage'
import priceFixtures from '../data/prices.json'
import type { DayPrices } from '../types'
import { getPrices } from '../data/api'

vi.mock('../data/api', () => ({
  getPrices: vi.fn(),
}))

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

function renderDashboard(initialEntry = '/dashboard') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/dashboard" element={<DashboardPage />} />
      </Routes>
    </MemoryRouter>,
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
