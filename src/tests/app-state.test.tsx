import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { appReducer, initialAppState } from '../state/appState'
import { AppProvider } from '../state/AppProvider'
import { useApp } from '../state/AppContext'
import type { Appliance, User } from '../types'
import { installLocalStorageMock } from './mockStorage'

const washingMachine: Appliance = {
  id: 'washer-1',
  name: 'Pračka',
  powerKw: 2,
  durationH: 2,
  enabled: true,
  icon: 'washing-machine',
}

const user: User = {
  email: 'matous@example.cz',
  hasPv: false,
  postalCode: '50003',
}

beforeEach(() => {
  installLocalStorageMock()
})

afterEach(() => {
  cleanup()
  window.localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  vi.restoreAllMocks()
})

describe('appReducer', () => {
  it('adds, updates, toggles, and removes appliances immutably', () => {
    const added = appReducer(initialAppState, {
      type: 'addAppliance',
      appliance: washingMachine,
    })
    const updated = appReducer(added, {
      type: 'updateAppliance',
      appliance: { ...washingMachine, name: 'Nová pračka' },
    })
    const toggled = appReducer(updated, {
      type: 'toggleAppliance',
      id: washingMachine.id,
    })
    const removed = appReducer(toggled, {
      type: 'removeAppliance',
      id: washingMachine.id,
    })

    expect(initialAppState.appliances).toEqual([])
    expect(added.appliances).toEqual([washingMachine])
    expect(toggled.appliances[0]).toMatchObject({
      name: 'Nová pračka',
      enabled: false,
    })
    expect(removed.appliances).toEqual([])
  })

  it('updates the user and theme through actions from the SPEC', () => {
    const registered = appReducer(initialAppState, { type: 'register', user })
    const withPostalCode = appReducer(registered, {
      type: 'setPostalCode',
      postalCode: '500 03',
    })
    const withOnboardingStep = appReducer(registered, {
      type: 'setOnboardingStep',
      step: 'location',
    })
    const withPv = appReducer(registered, {
      type: 'setPv',
      hasPv: true,
      pv: { kwp: 8, orientation: 'south', tiltDeg: 30 },
    })
    const withoutPv = appReducer(withPv, { type: 'setPv', hasPv: false })
    const withLightTheme = appReducer(withPv, {
      type: 'setTheme',
      theme: 'light',
    })
    const loggedOut = appReducer(withLightTheme, { type: 'logout' })
    const loggedIn = appReducer(loggedOut, { type: 'login' })

    expect(withPv.user?.pv?.kwp).toBe(8)
    expect(withPostalCode.user?.postalCode).toBe('500 03')
    expect(withOnboardingStep.user?.onboardingStep).toBe('location')
    expect(withLightTheme.theme).toBe('light')
    expect(withoutPv.user).toMatchObject({
      hasPv: false,
      pv: { kwp: 8, orientation: 'south', tiltDeg: 30 },
    })
    expect(registered.isAuthenticated).toBe(true)
    expect(loggedOut.isAuthenticated).toBe(false)
    expect(loggedOut.user).toEqual(withLightTheme.user)
    expect(loggedIn.isAuthenticated).toBe(true)
  })
})

function StateProbe() {
  const { state, dispatch, isReady, storageIssue } = useApp()

  return (
    <div>
      <p>{isReady ? 'Připraveno' : 'Načítání'}</p>
      <p>{state.isAuthenticated ? 'Přihlášen' : 'Odhlášen'}</p>
      <p>{state.user?.email}</p>
      <p>{state.appliances.map(({ name }) => name).join(', ')}</p>
      {storageIssue && <div role="alert">{storageIssue.message}</div>}
      <button
        type="button"
        onClick={() =>
          dispatch({
            type: 'addAppliance',
            appliance: { ...washingMachine, id: 'washer-2', name: 'Myčka' },
          })
        }
      >
        Přidat testovací spotřebič
      </button>
    </div>
  )
}

describe('AppProvider persistence', () => {
  it('migrates older saved profiles to authenticated state', async () => {
    window.localStorage.setItem(
      'wattspot',
      JSON.stringify({
        user,
        appliances: [washingMachine],
        theme: 'dark',
      }),
    )

    render(
      <AppProvider>
        <StateProbe />
      </AppProvider>,
    )

    expect(await screen.findByText('Přihlášen')).toBeInTheDocument()
    expect(screen.getByText('matous@example.cz')).toBeInTheDocument()
    await waitFor(() => {
      expect(
        JSON.parse(window.localStorage.getItem('wattspot') ?? '{}')
          .isAuthenticated,
      ).toBe(true)
    })
  })

  it('preserves an explicitly logged-out state when hydrating', async () => {
    window.localStorage.setItem(
      'wattspot',
      JSON.stringify({
        user,
        isAuthenticated: false,
        appliances: [washingMachine],
        theme: 'dark',
      }),
    )

    render(
      <AppProvider>
        <StateProbe />
      </AppProvider>,
    )

    expect(await screen.findByText('Odhlášen')).toBeInTheDocument()
    expect(screen.getByText('matous@example.cz')).toBeInTheDocument()
    expect(screen.getByText('Pračka')).toBeInTheDocument()
  })

  it('hydrates state from localStorage and persists reducer updates', async () => {
    window.localStorage.setItem(
      'wattspot',
      JSON.stringify({
        ...initialAppState,
        appliances: [washingMachine],
      }),
    )

    render(
      <AppProvider>
        <StateProbe />
      </AppProvider>,
    )

    expect(await screen.findByText('Připraveno')).toBeInTheDocument()
    expect(screen.getByText('Pračka')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Přidat testovací spotřebič' }))

    await waitFor(() => {
      const savedState = JSON.parse(
        window.localStorage.getItem('wattspot') ?? '{}',
      )
      expect(savedState.appliances).toHaveLength(2)
    })
  })

  it('shows malformed saved data and does not overwrite it', async () => {
    window.localStorage.setItem('wattspot', '{invalid json')

    render(
      <AppProvider>
        <StateProbe />
      </AppProvider>,
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Uložená data mají neplatný formát.',
    )
    expect(window.localStorage.getItem('wattspot')).toBe('{invalid json')
  })

  it('surfaces localStorage read failures', async () => {
    vi.spyOn(window.localStorage, 'getItem').mockImplementation(() => {
      throw new Error('Storage disabled')
    })

    render(
      <AppProvider>
        <StateProbe />
      </AppProvider>,
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Uložená data se nepodařilo načíst.',
    )
  })

  it('surfaces localStorage write failures', async () => {
    vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw new Error('Storage disabled')
    })

    render(
      <AppProvider>
        <StateProbe />
      </AppProvider>,
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Změny se nepodařilo uložit.',
    )
  })
})
