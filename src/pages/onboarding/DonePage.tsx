import { Check } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'

export function DonePage() {
  const navigate = useNavigate()

  return (
    <section className="text-center">
      <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-cheap/15 text-cheap">
        <Check aria-hidden="true" size={28} strokeWidth={2} />
      </span>
      <p className="mb-2 text-xs font-semibold text-accent tabular-nums">
        Krok 5 z 5
      </p>
      <h1 className="mb-2 text-2xl font-semibold">Vše je připraveno</h1>
      <p className="mb-6 text-sm text-fg-muted">
        Profil a spotřebiče jsou uložené v tomto prohlížeči.
      </p>
      <Button
        type="button"
        className="w-full"
        onClick={() => navigate('/dashboard')}
      >
        Přejít na přehled
      </Button>
    </section>
  )
}
