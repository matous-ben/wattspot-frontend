import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Checkbox } from '../../components/ui/Checkbox'
import { starterAppliances } from '../../data/starterAppliances'
import { useApp } from '../../state/AppContext'

export function OnboardingAppliancesPage() {
  const { state, dispatch } = useApp()
  const navigate = useNavigate()
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [showError, setShowError] = useState(false)

  function toggleSelection(id: string, checked: boolean) {
    setSelectedIds((current) =>
      checked
        ? [...current, id]
        : current.filter((selectedId) => selectedId !== id),
    )
    setShowError(false)
  }

  function handleContinue() {
    if (selectedIds.length === 0) {
      setShowError(true)
      return
    }

    for (const appliance of starterAppliances) {
      if (
        selectedIds.includes(appliance.id) &&
        !state.appliances.some(({ id }) => id === appliance.id)
      ) {
        dispatch({ type: 'addAppliance', appliance })
      }
    }
    dispatch({ type: 'setOnboardingStep', step: 'done' })
    navigate('/onboarding/done')
  }

  return (
    <section>
      <p className="mb-2 text-xs font-semibold text-accent tabular-nums">
        Krok 4 z 5
      </p>
      <h1 className="mb-2 text-2xl font-semibold">Přidej první spotřebič</h1>
      <p className="mb-6 text-sm text-fg-muted">
        Vyber alespoň jeden. Můžeš začít třeba pračkou nebo myčkou.
      </p>
      <div className="mb-4 grid gap-3">
        {starterAppliances.map((appliance) => (
          <Card key={appliance.id} className="p-3">
            <Checkbox
              checked={selectedIds.includes(appliance.id)}
              onChange={(checked) => toggleSelection(appliance.id, checked)}
              label={`${appliance.name} · ${appliance.powerKw} kW · ${appliance.durationH} h`}
              className="tabular-nums"
            />
          </Card>
        ))}
      </div>
      {showError && (
        <p className="mb-4 text-sm font-medium text-expensive" role="alert">
          Vyber alespoň jeden spotřebič.
        </p>
      )}
      <Button type="button" className="w-full" onClick={handleContinue}>
        Pokračovat
      </Button>
    </section>
  )
}
