import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AppliancesPage } from '../pages/AppliancesPage'
import { AppProvider } from '../state/AppProvider'
import { useApp } from '../state/AppContext'
import type { Appliance } from '../types'
import { installLocalStorageMock } from './mockStorage'

const washingMachine: Appliance = {
  id: 'washer-1',
  name: 'Pračka',
  powerKw: 2,
  durationH: 2,
  enabled: true,
  icon: 'washing-machine',
}

beforeEach(() => {
  installLocalStorageMock()
})

afterEach(() => {
  cleanup()
  window.localStorage.clear()
})

function renderPage(appliances: Appliance[] = []) {
  window.localStorage.setItem(
    'wattspot',
    JSON.stringify({
      user: null,
      appliances,
      theme: 'dark',
    }),
  )
  return render(
    <AppProvider>
      <AppliancesPage />
    </AppProvider>,
  )
}

describe('AppliancesPage', () => {
  it('shows loading and empty states, then adds a valid appliance', async () => {
    renderPage()

    expect(
      screen.getByRole('status', { name: 'Načítají se spotřebiče' }),
    ).toBeInTheDocument()
    expect(
      await screen.findByText(
        'Přidej první spotřebič a ukážeme ti, kdy ho pustit.',
      ),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Přidat spotřebič' }))
    const nameInput = screen.getByRole('textbox', {
      name: 'Název spotřebiče',
    })
    fireEvent.change(nameInput, { target: { value: 'Pračka' } })
    fireEvent.click(screen.getByRole('button', { name: 'Uložit' }))

    expect(
      await screen.findByRole('heading', { name: 'Pračka' }),
    ).toBeInTheDocument()
    expect(await screen.findByText('Spotřebič uložen.')).toBeInTheDocument()
  })

  it('shows field-level validation and does not save an invalid name', async () => {
    renderPage()
    await screen.findByText(
      'Přidej první spotřebič a ukážeme ti, kdy ho pustit.',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Přidat spotřebič' }))
    fireEvent.click(screen.getByRole('button', { name: 'Uložit' }))

    expect(
      screen.getByText('Zadej název o délce 1 až 30 znaků.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Pračka' })).not.toBeInTheDocument()
  })

  it('edits an appliance and toggles its enabled state', async () => {
    renderPage([washingMachine])
    await screen.findByRole('heading', { name: 'Pračka' })
    const editButton = screen.getByRole('button', { name: 'Upravit Pračka' })
    fireEvent.click(editButton)

    const nameInput = screen.getByRole('textbox', {
      name: 'Název spotřebiče',
    })
    fireEvent.change(nameInput, { target: { value: 'Myčka' } })
    fireEvent.click(screen.getByRole('button', { name: 'Uložit' }))

    expect(
      await screen.findByRole('heading', { name: 'Myčka' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Pračka' })).not.toBeInTheDocument()

    const toggle = screen.getByRole('switch', { name: 'Vypnout Myčka' })
    expect(toggle).toHaveClass('h-11')
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-checked', 'false')
  })

  it('confirms deletion before removing an appliance', async () => {
    renderPage([washingMachine])
    await screen.findByRole('heading', { name: 'Pračka' })

    fireEvent.click(screen.getByRole('button', { name: 'Smazat Pračka' }))
    expect(
      screen.getByRole('dialog', { name: 'Smazat spotřebič Pračka?' }),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Zrušit' }))
    expect(screen.getByRole('heading', { name: 'Pračka' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Smazat Pračka' }))
    fireEvent.click(screen.getByRole('button', { name: 'Smazat' }))

    expect(
      await screen.findByText(
        'Přidej první spotřebič a ukážeme ti, kdy ho pustit.',
      ),
    ).toBeInTheDocument()
    expect(await screen.findByText('Spotřebič smazán.')).toBeInTheDocument()
  })

  it('reports an appliance that disappears while its edit dialog is open', async () => {
    renderPageWithControl()
    await screen.findByRole('heading', { name: 'Pračka' })
    fireEvent.click(screen.getByRole('button', { name: 'Upravit Pračka' }))
    fireEvent.click(
      screen.getByRole('button', { name: 'Odebrat z jiné části aplikace' }),
    )

    expect(
      screen.getByRole('dialog', { name: 'Spotřebič nebyl nalezen' }),
    ).toBeInTheDocument()
  })

  it('shows a visible error when saved state cannot be read', async () => {
    window.localStorage.setItem('wattspot', '{invalid json')
    render(
      <AppProvider>
        <AppliancesPage />
      </AppProvider>,
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Uložená data mají neplatný formát.',
    )
    await waitFor(() => {
      expect(window.localStorage.getItem('wattspot')).toBe('{invalid json')
    })
  })
})

function renderPageWithControl() {
  window.localStorage.setItem(
    'wattspot',
    JSON.stringify({
      user: null,
      appliances: [washingMachine],
      theme: 'dark',
    }),
  )
  function RemoveApplianceControl() {
    const { dispatch } = useApp()
    return (
      <button
        type="button"
        onClick={() => dispatch({ type: 'removeAppliance', id: 'washer-1' })}
      >
        Odebrat z jiné části aplikace
      </button>
    )
  }

  return render(
    <AppProvider>
      <AppliancesPage />
      <RemoveApplianceControl />
    </AppProvider>,
  )
}
