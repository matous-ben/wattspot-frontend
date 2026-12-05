import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { NumberStepper } from '../components/ui/NumberStepper'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { Skeleton } from '../components/ui/Skeleton'
import { Toggle } from '../components/ui/Toggle'
import { validatePostalCode, validatePvKwp } from '../lib/validation'
import { useApp } from '../state/AppContext'
import type { PvOrientation } from '../types'

const orientations = [
  { value: 'south', label: 'Jih' },
  { value: 'south-east', label: 'JV' },
  { value: 'east-west', label: 'Východ–západ' },
] satisfies { value: PvOrientation; label: string }[]

export function ProfilePage() {
  const { state, dispatch, isReady, storageIssue } = useApp()
  const user = state.user
  const [postalCode, setPostalCode] = useState(user?.postalCode ?? '')
  const [hasPv, setHasPv] = useState(user?.hasPv ?? false)
  const [kwp, setKwp] = useState(user?.pv?.kwp ?? 8)
  const [orientation, setOrientation] = useState<PvOrientation>(
    user?.pv?.orientation ?? 'south',
  )
  const [tiltDeg, setTiltDeg] = useState(user?.pv?.tiltDeg ?? 30)
  const [submitted, setSubmitted] = useState(false)
  const [saved, setSaved] = useState(false)

  const postalCodeError = submitted ? validatePostalCode(postalCode) : null
  const pvError = submitted && hasPv ? validatePvKwp(kwp) : null

  useEffect(() => {
    if (!saved) return
    const timeoutId = window.setTimeout(() => setSaved(false), 2500)
    return () => window.clearTimeout(timeoutId)
  }, [saved])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    setSaved(false)
    if (validatePostalCode(postalCode) || (hasPv && validatePvKwp(kwp))) return

    dispatch({ type: 'setPostalCode', postalCode: postalCode.trim() })
    dispatch({
      type: 'setPv',
      hasPv,
      pv: hasPv ? { kwp, orientation, tiltDeg } : undefined,
    })
    setSaved(true)
  }

  if (!isReady) {
    return (
      <div role="status" aria-label="Načítání domácnosti">
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  if (!user) {
    return (
      <Card>
        <h1 className="text-2xl font-semibold">Domácnost nenalezena</h1>
        <p className="mt-3 text-sm text-fg-muted">
          V tomto prohlížeči není uložený profil domácnosti.
        </p>
        <Link
          to="/settings"
          className="mt-4 inline-flex min-h-11 items-center font-semibold text-accent hover:underline"
        >
          Zpět do nastavení
        </Link>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <header>
        <p className="text-sm text-fg-muted">Profil</p>
        <h1 className="mt-1 text-2xl font-semibold">Domácnost</h1>
        <p className="mt-2 text-sm text-fg-muted">
          Údaje zůstávají uložené v tomto prohlížeči.
        </p>
      </header>

      {storageIssue && <Alert type="error">{storageIssue.message}</Alert>}
      {saved && <Alert type="success">Údaje domácnosti byly uloženy.</Alert>}

      <form className="flex flex-col gap-5" noValidate onSubmit={handleSubmit}>
        <Card className="flex flex-col gap-5">
          <h2 className="text-lg font-semibold">Lokalita</h2>
          <Input
            label="PSČ"
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="500 03"
            value={postalCode}
            onChange={setPostalCode}
            error={postalCodeError ?? undefined}
          />
        </Card>

        <Card className="flex flex-col gap-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">Fotovoltaika</h2>
              <p className="mt-1 text-sm text-fg-muted">
                {hasPv ? 'FVE je zapnutá.' : 'FVE je vypnutá.'}
              </p>
            </div>
            <Toggle
              checked={hasPv}
              onChange={setHasPv}
              label="Mám fotovoltaiku"
            />
          </div>

          {hasPv && (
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
                {pvError && (
                  <p className="mt-2 text-xs font-medium text-expensive" role="alert">
                    {pvError}
                  </p>
                )}
              </div>
              <SegmentedControl
                label="Orientace panelů"
                options={orientations}
                value={orientation}
                onChange={setOrientation}
              />
              <NumberStepper
                label="Sklon panelů"
                value={tiltDeg}
                onChange={setTiltDeg}
                min={0}
                max={60}
                step={5}
                unit="°"
              />
            </div>
          )}
        </Card>

        <Button type="submit" className="w-full">
          Uložit změny
        </Button>
      </form>
    </div>
  )
}
