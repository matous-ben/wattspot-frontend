import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/layout/AuthLayout'
import { Button } from '../components/ui/Button'
import { Checkbox } from '../components/ui/Checkbox'
import { Input } from '../components/ui/Input'
import { Skeleton } from '../components/ui/Skeleton'
import { validateEmail, validatePassword } from '../lib/validation'
import { useApp } from '../state/AppContext'
import { getOnboardingRedirect } from '../lib/onboarding'

export function RegistrationPage() {
  const { state, dispatch, isReady } = useApp()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [consent, setConsent] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  if (!isReady) {
    return (
      <main className="min-h-dvh bg-app px-4 py-8">
        <Skeleton
          aria-label="Načítání profilu"
          className="mx-auto h-80 w-full max-w-md"
        />
      </main>
    )
  }

  if (state.user) {
    return (
      <Navigate
        to={
          state.isAuthenticated
            ? getOnboardingRedirect(state.user, state.appliances) ?? '/dashboard'
            : '/login'
        }
        replace
      />
    )
  }

  const emailError = submitted ? validateEmail(email) : null
  const passwordError = submitted ? validatePassword(password) : null
  const consentError =
    submitted && !consent ? 'Pro pokračování potvrď souhlas s podmínkami.' : null
  const footer = (
    <p className="text-sm text-fg-muted">
      Už máš účet?{' '}
      <Link
        to="/login"
        className="inline-flex min-h-11 items-center font-semibold text-accent hover:underline"
      >
        Přihlásit se
      </Link>
    </p>
  )

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (validateEmail(email) || validatePassword(password) || !consent) return

    dispatch({
      type: 'register',
      user: {
        email: email.trim(),
        hasPv: false,
        postalCode: '',
        onboardingStep: 'welcome',
      },
    })
    navigate('/onboarding/welcome')
  }

  return (
    <AuthLayout title="Vytvoř si účet" footer={footer}>
      <form className="flex flex-1 flex-col gap-5" noValidate onSubmit={handleSubmit}>
        <Input
          label="E-mail"
          type="email"
          autoComplete="email"
          placeholder="jan@example.cz"
          value={email}
          onChange={setEmail}
          error={emailError ?? undefined}
        />
        <Input
          label="Heslo"
          type="password"
          autoComplete="new-password"
          placeholder="Zde vložte své heslo"
          value={password}
          onChange={setPassword}
          error={passwordError ?? undefined}
          helper="Heslo musí mít alespoň 8 znaků. V této ukázce se neukládá."
        />
        <div>
          <Checkbox
            checked={consent}
            onChange={setConsent}
            label="Souhlasím s podmínkami používání WattSpotu."
          />
          {consentError && (
            <p className="mt-1 text-xs font-medium text-expensive" role="alert">
              {consentError}
            </p>
          )}
        </div>
        <Button type="submit" className="mt-auto w-full">
          Vytvořit účet
        </Button>
      </form>
    </AuthLayout>
  )
}
