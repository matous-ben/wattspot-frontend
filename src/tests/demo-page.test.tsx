import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import priceFixtures from '../data/prices.json'
import { getPrices } from '../data/api'
import { DemoPage } from '../pages/DemoPage'
import { AppProvider } from '../state/AppProvider'
import { installLocalStorageMock } from './mockStorage'

vi.mock('../data/api', () => ({
  getPrices: vi.fn(),
}))

function renderDemo() {
  return render(
    <AppProvider>
      <MemoryRouter initialEntries={['/demo']}>
        <Routes>
          <Route path="/demo" element={<DemoPage />} />
          <Route path="/register" element={<h1>Registrace</h1>} />
        </Routes>
      </MemoryRouter>
    </AppProvider>,
  )
}

beforeEach(() => {
  installLocalStorageMock()
  vi.mocked(getPrices).mockResolvedValue(priceFixtures.today)
})

afterEach(() => {
  cleanup()
  window.localStorage.clear()
  vi.resetAllMocks()
})

describe('DemoPage', () => {
  it('shows the public dashboard, lets visitors dismiss the notice, and links to registration', async () => {
    renderDemo()

    expect(
      screen.getByText('Ceny a údaje na této stránce jsou pouze ukázkové.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Ukázkový přehled'),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('region', {
        name: 'Hodinové ceny elektřiny',
      }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Zatím tu nic není' }),
    ).not.toBeInTheDocument()

    fireEvent.click(
      screen.getByRole('button', { name: 'Zavřít upozornění' }),
    )
    expect(
      screen.queryByText('Ceny a údaje na této stránce jsou pouze ukázkové.'),
    ).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Vytvořit účet' }))
    expect(
      await screen.findByRole('heading', { name: 'Registrace' }),
    ).toBeInTheDocument()
  })
})
