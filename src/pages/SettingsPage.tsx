import { Link } from 'react-router-dom'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { useApp } from '../state/AppContext'
import type { Theme } from '../state/appState'

const themeOptions = [
  { value: 'dark', label: 'Tmavý' },
  { value: 'light', label: 'Světlý' },
] satisfies { value: Theme; label: string }[]

export function SettingsPage() {
  const { state, dispatch, storageIssue } = useApp()

  function handleLogout() {
    dispatch({ type: 'logout' })
  }

  return (
    <div className="flex flex-col gap-5">
      {storageIssue && <Alert type="error">{storageIssue.message}</Alert>}
      <Card>
        <p className="text-sm text-fg-muted">Účet</p>
        <h1 className="mt-1 text-2xl font-semibold">Nastavení</h1>
        <p className="mt-3 text-sm text-fg-muted">{state.user?.email}</p>
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Vzhled aplikace</h2>
        <SegmentedControl
          label="Barevný motiv"
          options={themeOptions}
          value={state.theme}
          onChange={(theme) => dispatch({ type: 'setTheme', theme })}
        />
      </Card>

      <Card className="flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-semibold">Domácnost</h2>
          <p className="mt-1 text-sm text-fg-muted">
            Uprav PSČ a údaje o své fotovoltaice.
          </p>
        </div>
        <Link
          to="/profile"
          className="inline-flex min-h-12 items-center justify-center rounded-xl border border-line bg-surface-2 px-6 text-sm font-semibold text-fg transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
        >
          Upravit domácnost
        </Link>
      </Card>

      <Button
        type="button"
        variant="destructive"
        className="w-full"
        onClick={handleLogout}
      >
        Odhlásit se
      </Button>
    </div>
  )
}
