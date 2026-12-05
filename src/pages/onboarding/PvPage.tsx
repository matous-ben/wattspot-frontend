import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { NumberStepper } from '../../components/ui/NumberStepper'
import { SegmentedControl } from '../../components/ui/SegmentedControl'
import { validatePvKwp } from '../../lib/validation'
import { useApp } from '../../state/AppContext'
import type { PvOrientation } from '../../types'

const orientations = [
  { value: 'south', label: 'Jih' },
  { value: 'south-east', label: 'JV' },
  { value: 'east-west', label: 'Východ–západ' },
] satisfies { value: PvOrientation; label: string }[]

export function PvPage() {
  const { state, dispatch } = useApp()
  const navigate = useNavigate()
  const [kwp, setKwp] = useState(state.user?.pv?.kwp ?? 8)
  const [orientation, setOrientation] = useState<PvOrientation>(
    state.user?.pv?.orientation ?? 'south',
  )
  const [tiltDeg, setTiltDeg] = useState(state.user?.pv?.tiltDeg ?? 30)
  const error = validatePvKwp(kwp)

  function handleContinue() {
    if (error) return
    dispatch({
      type: 'setPv',
      hasPv: true,
      pv: { kwp, orientation, tiltDeg },
    })
    dispatch({ type: 'setOnboardingStep', step: 'appliances' })
    navigate('/onboarding/appliances')
  }

  return (
    <section>
      <p className="mb-2 text-xs font-semibold text-accent tabular-nums">
        Krok 3 z 5
      </p>
      <h1 className="mb-2 text-2xl font-semibold">Nastav svou FVE</h1>
      <p className="mb-6 text-sm text-fg-muted">
        Zatím jde o jednoduchý orientační odhad. Údaje můžeš později změnit.
      </p>
      <div className="flex flex-col gap-5">
        <div>
          <NumberStepper
            label="Výkon fotovoltaiky"
            value={kwp}
            onChange={setKwp}
            min={0.5}
            max={50}
            step={0.5}
            unit="kWp"
          />
          {error && (
            <p className="mt-2 text-xs font-medium text-expensive" role="alert">
              {error}
            </p>
          )}
        </div>
        <div>
          <p className="mb-2 text-xs font-medium text-fg-muted">
            Orientace panelů
          </p>
          <SegmentedControl
            label="Orientace panelů"
            options={orientations}
            value={orientation}
            onChange={setOrientation}
          />
        </div>
        <NumberStepper
          label="Sklon panelů"
          value={tiltDeg}
          onChange={setTiltDeg}
          min={0}
          max={60}
          step={5}
          unit="°"
        />
        <Button
          type="button"
          className="w-full"
          disabled={Boolean(error)}
          onClick={handleContinue}
        >
          Pokračovat
        </Button>
      </div>
    </section>
  )
}
