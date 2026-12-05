import { Link, useNavigate } from 'react-router-dom'
import { PriceChart } from '../components/domain/PriceChart'
import { Button } from '../components/ui/Button'
import { Logo } from '../components/ui/Logo'
import priceFixtures from '../data/prices.json'
import pvForecast from '../data/pv-forecast.json'
import { getLevels } from '../lib/priceLevels'
import { scalePvProfile } from '../lib/pvProduction'

export function LandingPage() {
  const navigate = useNavigate()
  const points = priceFixtures.today.points
  const levels = getLevels(points.map(({ price }) => price))
  const production = scalePvProfile(pvForecast.profiles.south, 8)

  return (
    <main className="min-h-dvh bg-app px-5 pt-10 pb-6 text-fg md:flex md:items-center md:justify-center md:px-8 md:py-10">
      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-[390px] flex-col md:min-h-[calc(100dvh-5rem)] md:max-w-md">
        <header className="mb-7 flex justify-center">
          <Logo
            iconClassName="size-14"
            className="gap-3 [&>span:last-child]:text-3xl"
          />
        </header>
        <section className="text-center">
          <h1 className="text-4xl leading-[1.15] font-semibold tracking-[-0.02em]">
            Ušetři na elektřině v chytré hodině
          </h1>
          <p className="mt-5 text-lg leading-7 text-fg-muted">
            Sleduj spotové ceny OTE a předpověď fotovoltaiky na jednom místě.
          </p>
        </section>
        <div className="mt-8">
          <PriceChart
            points={points}
            levels={levels}
            nowHour={new Date().getHours()}
            production={production}
            compact
          />
        </div>
        <div className="mt-auto space-y-3 pt-10">
          <Button
            type="button"
            className="w-full"
            onClick={() => navigate('/register')}
          >
            Vytvořit účet
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            onClick={() => navigate('/login')}
          >
            Přihlásit se
          </Button>
          <Link
            to="/demo"
            className="inline-flex min-h-11 w-full items-center justify-center px-3 text-sm font-semibold text-accent hover:underline focus-visible:rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Prohlédnout ukázku
          </Link>
          <p className="pt-1 text-center text-sm text-fg-muted">
            Zdroj dat: OTE-CR
          </p>
        </div>
      </div>
    </main>
  )
}
