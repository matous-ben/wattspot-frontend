import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'

export function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-app px-4 text-center text-fg">
      <div className="w-full max-w-md">
        <p className="text-sm font-semibold text-accent">404</p>
        <h1 className="mt-2 text-3xl leading-9 font-semibold">
          Stránka nebyla nalezena
        </h1>
        <p className="mt-3 text-sm leading-5 text-fg-muted">
          Zkontroluj adresu nebo se vrať na úvodní stránku.
        </p>
        <Button
          variant="secondary"
          className="mt-6"
          onClick={() => navigate('/')}
        >
          <ArrowLeft aria-hidden="true" size={20} strokeWidth={2} />
          Zpět na úvodní stránku
        </Button>
      </div>
    </main>
  )
}
