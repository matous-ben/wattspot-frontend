import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { validatePostalCode } from '../../lib/validation'
import { useApp } from '../../state/AppContext'

export function LocationPage() {
  const { state, dispatch } = useApp()
  const navigate = useNavigate()
  const [postalCode, setPostalCode] = useState(state.user?.postalCode ?? '')
  const [submitted, setSubmitted] = useState(false)
  const error = submitted ? validatePostalCode(postalCode) : null

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (validatePostalCode(postalCode)) return

    dispatch({ type: 'setPostalCode', postalCode: postalCode.trim() })
    const nextStep = state.user?.hasPv ? 'pv' : 'appliances'
    dispatch({ type: 'setOnboardingStep', step: nextStep })
    navigate(`/onboarding/${nextStep}`)
  }

  return (
    <section>
      <p className="mb-2 text-xs font-semibold text-accent tabular-nums">
        Krok 2 z 5
      </p>
      <h1 className="mb-2 text-2xl font-semibold">Kde bydlíš?</h1>
      <p className="mb-6 text-sm text-fg-muted">
        PSČ uložíme k profilu. Odhad výroby podle oblasti můžeme doplnit později.
      </p>
      <form className="flex flex-col gap-6" noValidate onSubmit={handleSubmit}>
        <Input
          label="PSČ"
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="500 03"
          value={postalCode}
          onChange={setPostalCode}
          error={error ?? undefined}
        />
        <Button type="submit" className="w-full">
          Pokračovat
        </Button>
      </form>
    </section>
  )
}
