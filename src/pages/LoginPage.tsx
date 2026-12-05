import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/layout/AuthLayout'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Skeleton } from '../components/ui/Skeleton'
import { validateEmail, validatePassword } from '../lib/validation'
import { getOnboardingRedirect } from '../lib/onboarding'
import { useApp } from '../state/AppContext'

export function LoginPage() {
  const { state, dispatch, isReady } = useApp()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const emailError = submitted ? validateEmail(email) : null
  const passwordError = submitted ? validatePassword(password) : null

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    setFormError(null)
    if (validateEmail(email) || validatePassword(password)) return

    const savedEmail = state.user?.email.trim().toLowerCase()
    if (savedEmail !== email.trim().toLowerCase()) {
      setFormError('Profil se zadaným e-mailem tu není. Nejdřív si vytvoř účet.')
      return
    }

    dispatch({ type: 'login' })
    setIsLoading(true)
    const destination =
      getOnboardingRedirect(state.user, state.appliances) ?? '/dashboard'
    window.setTimeout(() => navigate(destination), 450)
  }

  const footer = (
    <p className="text-sm text-fg-muted">
      Nemáš účet?{' '}
      <Link
        to="/register"
        className="inline-flex min-h-11 items-center font-semibold text-accent hover:underline"
      >
        Zaregistruj se
      </Link>
    </p>
  )

  if (!isReady) {
    return (
      <AuthLayout title="Vítej zpět">
        <div role="status" aria-label="Načítání profilu" className="flex-1">
          <Skeleton className="h-full min-h-64 w-full" />
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Vítej zpět" footer={footer}>
      <form className="flex flex-1 flex-col gap-5" noValidate onSubmit={handleSubmit}>
        <Input
          label="E-mail"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          error={emailError ?? undefined}
        />
        <Input
          label="Heslo"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
          error={passwordError ?? undefined}
          helper="Ukázkové přihlášení: heslo se neukládá ani neověřuje."
        />
        <Link
          to="/forgot-password"
          className="min-h-11 self-center py-3 text-sm font-semibold text-accent hover:underline"
        >
          Zapomenuté heslo?
        </Link>
        {formError && (
          <p className="text-sm font-medium text-expensive" role="alert">
            {formError}
          </p>
        )}
        <Button
          type="submit"
          className="mt-auto w-full"
          loading={isLoading}
        >
          Přihlásit se
        </Button>
      </form>
    </AuthLayout>
  )
}
