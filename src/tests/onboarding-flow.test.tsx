import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { OnboardingGuard } from '../components/layout/OnboardingGuard'
import { ProtectedRoute } from '../components/layout/ProtectedRoute'
import { WizardLayout } from '../components/layout/WizardLayout'
import { RegistrationPage } from '../pages/RegistrationPage'
import { WelcomePage } from '../pages/onboarding/WelcomePage'
import { LocationPage } from '../pages/onboarding/LocationPage'
import { PvPage } from '../pages/onboarding/PvPage'
import { OnboardingAppliancesPage } from '../pages/onboarding/AppliancesPage'
import { DonePage } from '../pages/onboarding/DonePage'
import { AppProvider } from '../state/AppProvider'
import { installLocalStorageMock } from './mockStorage'

function FlowRoutes() {
  return (
    <Routes>
      <Route path="/register" element={<RegistrationPage />} />
      <Route element={<OnboardingGuard />}>
        <Route path="/onboarding" element={<WizardLayout />}>
          <Route path="welcome" element={<WelcomePage />} />
          <Route path="location" element={<LocationPage />} />
          <Route path="pv" element={<PvPage />} />
          <Route path="appliances" element={<OnboardingAppliancesPage />} />
          <Route path="done" element={<DonePage />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<h1>Dashboard</h1>} />
      </Route>
      <Route path="*" element={<h1>Nenalezeno</h1>} />
    </Routes>
  )
}

function renderFlow(initialEntry: string) {
  return render(
    <AppProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <FlowRoutes />
      </MemoryRouter>
    </AppProvider>,
  )
}

beforeEach(() => {
  installLocalStorageMock()
})

afterEach(() => {
  cleanup()
  window.localStorage.clear()
  vi.restoreAllMocks()
})

describe('registration and onboarding flow', () => {
  it('registers without storing the password and completes setup without FVE', async () => {
    renderFlow('/register')

    fireEvent.change(await screen.findByLabelText('E-mail'), {
      target: { value: 'student@example.cz' },
    })
    fireEvent.change(screen.getByLabelText('Heslo'), {
      target: { value: 'bezpecneheslo' },
    })
    fireEvent.click(
      screen.getByRole('checkbox', {
        name: 'Souhlasím s podmínkami používání WattSpotu.',
      }),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Vytvořit účet' }))

    expect(
      await screen.findByRole('heading', { name: 'Máš fotovoltaiku?' }),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Pokračovat' }))

    fireEvent.change(await screen.findByLabelText('PSČ'), {
      target: { value: '500 03' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Pokračovat' }))

    expect(
      await screen.findByRole('heading', { name: 'Přidej první spotřebič' }),
    ).toBeInTheDocument()
    fireEvent.click(
      screen.getByRole('checkbox', { name: 'Pračka · 2 kW · 2 h' }),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Pokračovat' }))

    expect(
      await screen.findByRole('heading', { name: 'Vše je připraveno' }),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Přejít na přehled' }))
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeVisible()

    await waitFor(() => {
      const savedState = window.localStorage.getItem('wattspot')
      expect(savedState).toContain('student@example.cz')
      expect(savedState).not.toContain('bezpecneheslo')
      expect(savedState).toContain('starter-washer')
    })
  })

  it('resumes an existing profile at the saved PV step', async () => {
    window.localStorage.setItem(
      'wattspot',
      JSON.stringify({
        user: {
          email: 'student@example.cz',
          hasPv: true,
          postalCode: '50003',
          onboardingStep: 'pv',
        },
        appliances: [],
        theme: 'dark',
      }),
    )

    renderFlow('/dashboard')

    expect(
      await screen.findByRole('heading', { name: 'Nastav svou FVE' }),
    ).toBeInTheDocument()
  })

  it('skips the PV route for a profile without FVE', async () => {
    window.localStorage.setItem(
      'wattspot',
      JSON.stringify({
        user: {
          email: 'student@example.cz',
          hasPv: false,
          postalCode: '50003',
          onboardingStep: 'pv',
        },
        appliances: [],
        theme: 'dark',
      }),
    )

    renderFlow('/onboarding/pv')

    expect(
      await screen.findByRole('heading', { name: 'Přidej první spotřebič' }),
    ).toBeInTheDocument()
  })

  it('requires at least one appliance before continuing', async () => {
    window.localStorage.setItem(
      'wattspot',
      JSON.stringify({
        user: {
          email: 'student@example.cz',
          hasPv: false,
          postalCode: '50003',
          onboardingStep: 'appliances',
        },
        appliances: [],
        theme: 'dark',
      }),
    )

    renderFlow('/onboarding/appliances')
    await screen.findByRole('heading', { name: 'Přidej první spotřebič' })
    fireEvent.click(screen.getByRole('button', { name: 'Pokračovat' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Vyber alespoň jeden spotřebič.',
    )
    expect(
      screen.getByRole('heading', { name: 'Přidej první spotřebič' }),
    ).toBeInTheDocument()
  })
})
