import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { matchRoutes, MemoryRouter, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from '../components/layout/ProtectedRoute'
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage'
import { LandingPage } from '../pages/LandingPage'
import { DemoPage } from '../pages/DemoPage'
import { LoginPage } from '../pages/LoginPage'
import { RegistrationPage } from '../pages/RegistrationPage'
import { SettingsPage } from '../pages/SettingsPage'
import { ProfilePage } from '../pages/ProfilePage'
import { AppProvider } from '../state/AppProvider'
import { router } from '../routes'
import type { Appliance } from '../types'
import { installLocalStorageMock } from './mockStorage'

const appliance: Appliance = {
  id: 'washer-1',
  name: 'Pračka',
  powerKw: 2,
  durationH: 2,
  enabled: true,
  icon: 'washing-machine',
}

function AuthRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/demo" element={<DemoPage />} />
      <Route path="/register" element={<RegistrationPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<h1>Dashboard</h1>} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<h1>Nenalezeno</h1>} />
    </Routes>
  )
}

function renderAuth(initialEntry: string) {
  return render(
    <AppProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <AuthRoutes />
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

describe('public and auth pages', () => {
  it('registers the public, onboarding, and protected routes', () => {
    for (const path of [
      '/',
      '/demo',
      '/register',
      '/login',
      '/forgot-password',
      '/onboarding/welcome',
      '/dashboard',
      '/profile',
      '/settings',
    ]) {
      expect(matchRoutes(router.routes, path)).not.toBeNull()
    }
  })

  it('shows the landing chart and sends the primary action to registration', async () => {
    renderAuth('/')

    expect(
      screen.getByRole('heading', {
        name: 'Ušetři na elektřině v chytré hodině',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', {
        name: 'Hodinové ceny elektřiny a odhad výroby FVE',
      }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Vytvořit účet' }))
    expect(
      await screen.findByRole('heading', { name: 'Vytvoř si účet' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Přihlásit se' }),
    ).toHaveAttribute('href', '/login')
  })

  it('lets visitors open the public demo from the landing page', async () => {
    renderAuth('/')

    fireEvent.click(screen.getByRole('link', { name: 'Prohlédnout ukázku' }))

    expect(
      await screen.findByText('Ukázkový přehled'),
    ).toBeInTheDocument()
  })

  it('blocks login without a saved profile and accepts its matching email', async () => {
    window.localStorage.setItem(
      'wattspot',
      JSON.stringify({
        user: {
          email: 'student@example.cz',
          hasPv: false,
          postalCode: '50003',
          onboardingStep: 'done',
        },
        appliances: [appliance],
        theme: 'dark',
      }),
    )

    renderAuth('/login')
    fireEvent.change(await screen.findByLabelText('E-mail'), {
      target: { value: 'other@example.cz' },
    })
    fireEvent.change(screen.getByLabelText('Heslo'), {
      target: { value: 'abcdefgh' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Přihlásit se' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Profil se zadaným e-mailem tu není.',
    )

    fireEvent.change(screen.getByLabelText('E-mail'), {
      target: { value: 'STUDENT@example.cz' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Přihlásit se' }))
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeVisible()

    await waitFor(() => {
      expect(window.localStorage.getItem('wattspot')).not.toContain('abcdefgh')
    })
  })

  it('shows an honest confirmation without sending a password reset email', async () => {
    renderAuth('/forgot-password')
    fireEvent.change(await screen.findByLabelText('E-mail'), {
      target: { value: 'student@example.cz' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Poslat odkaz' }))

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Ukázka dokončena. E-mail s odkazem se neodeslal.',
    )
  })

  it('redirects protected app routes to login without a profile', async () => {
    renderAuth('/dashboard')

    expect(
      await screen.findByRole('heading', { name: 'Vítej zpět' }),
    ).toBeInTheDocument()
  })

  it('redirects a saved but logged-out profile to the public landing page', async () => {
    window.localStorage.setItem(
      'wattspot',
      JSON.stringify({
        user: {
          email: 'student@example.cz',
          hasPv: false,
          postalCode: '50003',
          onboardingStep: 'done',
        },
        isAuthenticated: false,
        appliances: [appliance],
        theme: 'dark',
      }),
    )

    renderAuth('/dashboard')

    expect(
      await screen.findByRole('heading', {
        name: 'Ušetři na elektřině v chytré hodině',
      }),
    ).toBeInTheDocument()
  })

  it('logs out without deleting the profile or household data, then logs back in', async () => {
    window.localStorage.setItem(
      'wattspot',
      JSON.stringify({
        user: {
          email: 'student@example.cz',
          hasPv: false,
          postalCode: '50003',
          onboardingStep: 'done',
        },
        isAuthenticated: true,
        appliances: [appliance],
        theme: 'dark',
      }),
    )

    renderAuth('/settings')
    fireEvent.click(await screen.findByRole('button', { name: 'Odhlásit se' }))

    expect(
      await screen.findByRole('heading', {
        name: 'Ušetři na elektřině v chytré hodině',
      }),
    ).toBeInTheDocument()
    await waitFor(() => {
      const savedState = JSON.parse(
        window.localStorage.getItem('wattspot') ?? '{}',
      )
      expect(savedState.isAuthenticated).toBe(false)
      expect(savedState.user.email).toBe('student@example.cz')
      expect(savedState.appliances).toEqual([appliance])
    })

    fireEvent.click(screen.getByRole('button', { name: 'Přihlásit se' }))
    fireEvent.change(await screen.findByLabelText('E-mail'), {
      target: { value: 'student@example.cz' },
    })
    fireEvent.change(screen.getByLabelText('Heslo'), {
      target: { value: 'abcdefgh' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Přihlásit se' }))

    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeVisible()
    await waitFor(() => {
      expect(
        JSON.parse(window.localStorage.getItem('wattspot') ?? '{}')
          .isAuthenticated,
      ).toBe(true)
    })
  })

  it('edits household details and validates postal code before saving', async () => {
    window.localStorage.setItem(
      'wattspot',
      JSON.stringify({
        user: {
          email: 'student@example.cz',
          hasPv: false,
          postalCode: '50003',
          onboardingStep: 'done',
        },
        isAuthenticated: true,
        appliances: [appliance],
        theme: 'dark',
      }),
    )

    renderAuth('/profile')
    const postalCodeInput = await screen.findByLabelText('PSČ')
    fireEvent.change(postalCodeInput, { target: { value: '123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Uložit změny' }))
    expect(await screen.findByText('Zadej pět číslic, např. 500 03.')).toBeInTheDocument()

    fireEvent.change(postalCodeInput, { target: { value: '123 45' } })
    fireEvent.click(screen.getByRole('switch', { name: 'Mám fotovoltaiku' }))
    fireEvent.click(
      screen.getByRole('radio', { name: 'Východ–západ' }),
    )
    fireEvent.click(
      screen.getByRole('button', { name: 'Zvýšit Výkon fotovoltaiky' }),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Uložit změny' }))

    expect(
      await screen.findByText('Údaje domácnosti byly uloženy.'),
    ).toBeInTheDocument()
    await waitFor(() => {
      const savedState = JSON.parse(
        window.localStorage.getItem('wattspot') ?? '{}',
      )
      expect(savedState.user).toMatchObject({
        postalCode: '123 45',
        hasPv: true,
        pv: { kwp: 8.5, orientation: 'east-west', tiltDeg: 30 },
      })
    })
  })

  it('changes and persists the app theme from settings', async () => {
    window.localStorage.setItem(
      'wattspot',
      JSON.stringify({
        user: {
          email: 'student@example.cz',
          hasPv: false,
          postalCode: '50003',
          onboardingStep: 'done',
        },
        isAuthenticated: true,
        appliances: [appliance],
        theme: 'dark',
      }),
    )

    renderAuth('/settings')
    fireEvent.click(await screen.findByRole('radio', { name: 'Světlý' }))

    await waitFor(() => {
      expect(document.documentElement).toHaveAttribute('data-theme', 'light')
      expect(
        JSON.parse(window.localStorage.getItem('wattspot') ?? '{}').theme,
      ).toBe('light')
    })
  })
})
