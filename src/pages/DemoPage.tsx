import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DashboardPage } from './DashboardPage'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { Logo } from '../components/ui/Logo'

export function DemoPage() {
  const [showNotice, setShowNotice] = useState(true)
  const navigate = useNavigate()

  return (
    <main className="min-h-dvh bg-app px-4 py-6 text-fg md:px-8 md:py-10">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
        <header className="flex items-center justify-between">
          <Link
            to="/"
            aria-label="Zpět na úvodní stránku"
            className="inline-flex min-h-11 items-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Logo />
          </Link>
          <p className="text-sm font-medium text-fg-muted">Ukázka aplikace</p>
        </header>

        {showNotice && (
          <Alert type="info" onClose={() => setShowNotice(false)}>
            Ceny a údaje na této stránce jsou pouze ukázkové.
          </Alert>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-lg font-semibold">Ukázkový přehled</p>
            <p className="mt-1 text-sm text-fg-muted">
              Prohlédni si, jak WattSpot pracuje s hodinovými cenami.
            </p>
          </div>
          <Button
            type="button"
            className="w-full sm:w-auto"
            onClick={() => navigate('/register')}
          >
            Vytvořit účet
          </Button>
        </div>

        <DashboardPage />
      </div>
    </main>
  )
}
