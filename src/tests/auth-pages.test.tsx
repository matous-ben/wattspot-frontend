import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { matchRoutes, MemoryRouter, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from '../components/layout/ProtectedRoute'
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage'
import { LandingPage } from '../pages/LandingPage'
import { LoginPage } from '../pages/LoginPage'
import { RegistrationPage } from '../pages/RegistrationPage'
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
      <Route path="/register" element={<RegistrationPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<h1>Dashboard</h1>} />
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
      '/register',
      '/login',
      '/forgot-password',
      '/onboarding/welcome',
      '/dashboard',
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
})
