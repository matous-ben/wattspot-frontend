import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { useApp } from '../../state/AppContext'

const pvOptions = [
  {
    value: true,
    title: 'Ano, mám FVE',
    detail: 'Nastavíme její základní parametry.',
  },
  {
    value: false,
    title: 'Ne, nemám FVE',
    detail: 'Doporučení budou vycházet z cen elektřiny.',
  },
]

export function WelcomePage() {
  const { state, dispatch } = useApp()
  const navigate = useNavigate()
  const [hasPv, setHasPv] = useState(state.user?.hasPv ?? false)

  function handleContinue() {
    dispatch({ type: 'setPv', hasPv })
    dispatch({ type: 'setOnboardingStep', step: 'location' })
    navigate('/onboarding/location')
  }

  return (
    <section>
      <p className="mb-2 text-xs font-semibold text-accent tabular-nums">
        Krok 1 z 5
      </p>
      <h1 className="mb-2 text-2xl font-semibold">Máš fotovoltaiku?</h1>
      <p className="mb-6 text-sm text-fg-muted">
        Podle toho upravíme odhad výroby a doporučení.
      </p>
      <div className="mb-6 grid gap-3">
        {pvOptions.map((option) => (
          <button
            key={String(option.value)}
            type="button"
            aria-pressed={hasPv === option.value}
            onClick={() => setHasPv(option.value)}
            className={`min-h-20 rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              hasPv === option.value
                ? 'border-accent bg-accent/10'
                : 'border-line bg-surface hover:bg-surface-2'
            }`}
          >
            <span className="block font-semibold">{option.title}</span>
            <span className="mt-1 block text-sm text-fg-muted">
              {option.detail}
            </span>
          </button>
        ))}
      </div>
      <Button type="button" className="w-full" onClick={handleContinue}>
        Pokračovat
      </Button>
    </section>
  )
}
