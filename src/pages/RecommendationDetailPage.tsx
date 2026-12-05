import { useEffect, useRef, useState } from 'react'
import { Search } from 'lucide-react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { TimeWindowBar } from '../components/domain/TimeWindowBar'
import { Alert } from '../components/ui/Alert'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { MetricCard } from '../components/ui/MetricCard'
import { Skeleton } from '../components/ui/Skeleton'
import { getPrices } from '../data/api'
import pvForecast from '../data/pv-forecast.json'
import { formatDate, formatPrice } from '../lib/format'
import { getRecommendations } from '../lib/recommend'
import { scalePvProfile } from '../lib/pvProduction'
import { useApp } from '../state/AppContext'
import type { DayPrices } from '../types'

type PricesState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'empty' }
  | { status: 'ready'; prices: DayPrices }

const savingFormatter = new Intl.NumberFormat('cs-CZ', {
  maximumFractionDigits: 0,
})

function formatHour(hour: number) {
  return `${String(hour).padStart(2, '0')}:00`
}

export function RecommendationDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { state, isReady, storageIssue } = useApp()
  const [searchParams, setSearchParams] = useSearchParams()
  const showError = searchParams.get('error') === '1'
  const [pricesState, setPricesState] = useState<PricesState>({
    status: 'loading',
  })
  const [retryCount, setRetryCount] = useState(0)
  const [successToast, setSuccessToast] = useState(false)
  const showToastOnSuccess = useRef(false)

  useEffect(() => {
    let active = true

    if (!isReady) {
      return () => {
        active = false
      }
    }

    getPrices('today', { simulateError: showError })
      .then((prices) => {
        if (!active) return

        if (!prices || prices.points.length === 0) {
          setPricesState({ status: 'empty' })
        } else {
          setPricesState({ status: 'ready', prices })
          if (showToastOnSuccess.current) {
            setSuccessToast(true)
            showToastOnSuccess.current = false
          }
        }
      })
      .catch(() => {
        if (active) setPricesState({ status: 'error' })
      })

    return () => {
      active = false
    }
  }, [isReady, retryCount, showError])

  useEffect(() => {
    if (!successToast) return
    const timeoutId = window.setTimeout(() => setSuccessToast(false), 2500)
    return () => window.clearTimeout(timeoutId)
  }, [successToast])

  const retryLoading = () => {
    showToastOnSuccess.current = pricesState.status === 'error'
    setPricesState({ status: 'loading' })

    if (showError) {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete('error')
      setSearchParams(nextParams, { replace: true })
      return
    }

    setRetryCount((count) => count + 1)
  }

  const appliance = state.appliances.find(
    (candidate) => candidate.id === id && candidate.enabled,
  )
  const pvProduction =
    state.user?.hasPv && state.user.pv
      ? scalePvProfile(
          pvForecast.profiles[state.user.pv.orientation],
          state.user.pv.kwp,
        )
      : undefined
  const recommendation =
    pricesState.status === 'ready'
      ? getRecommendations(
          pricesState.prices.points,
          state.appliances,
          new Date().getHours(),
          pvProduction,
        ).find((item) => item.applianceId === id)
      : undefined

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-medium text-fg-muted">
          {pricesState.status === 'ready'
            ? formatDate(new Date(`${pricesState.prices.date}T12:00:00`))
            : 'Úspora'}
        </p>
        <h1 className="mt-1 text-2xl leading-7 font-semibold">
          Detail doporučení
        </h1>
      </header>

      {storageIssue && (
        <Alert type="error">{storageIssue.message}</Alert>
      )}

      {successToast && (
        <Alert type="success">Ceny se podařilo načíst.</Alert>
      )}

      {(!isReady || pricesState.status === 'loading') && (
        <div
          role="status"
          aria-label="Načítá se detail doporučení"
          className="grid gap-4 lg:grid-cols-2"
        >
          <Skeleton className="h-56 w-full" />
          <div className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
          <span className="sr-only">Načítá se doporučení…</span>
        </div>
      )}

      {isReady && pricesState.status === 'error' && (
        <div className="space-y-4">
          <Alert type="error">
            Ceny se nepodařilo načíst. Zkontroluj připojení a zkus to znovu.
          </Alert>
          <Button onClick={retryLoading}>Zkusit znovu</Button>
        </div>
      )}

      {isReady && pricesState.status === 'empty' && (
        <EmptyState
          icon={<Search size={28} strokeWidth={2} />}
          title="Ceny nejsou k dispozici"
          text="Pro dnešek zatím nemáme žádné hodinové ceny."
          action={
            <Button variant="secondary" onClick={retryLoading}>
              Načíst znovu
            </Button>
          }
        />
      )}

      {isReady &&
        pricesState.status === 'ready' &&
        (!appliance || !recommendation) && (
          <EmptyState
            icon={<Search size={28} strokeWidth={2} />}
            title="Doporučení nebylo nalezeno"
            text="Spotřebič mohl být vypnutý nebo pro něj dnes není výhodné časové okno."
            action={
              <Button
                variant="secondary"
                onClick={() => navigate('/recommendations')}
              >
                Zobrazit všechna doporučení
              </Button>
            }
          />
        )}

      {isReady &&
        pricesState.status === 'ready' &&
        appliance &&
        recommendation && (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,1fr)]">
            <Card className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-fg-muted">{appliance.name}</p>
                  <h2 className="mt-1 text-lg font-semibold">
                    Nejvýhodnější čas
                  </h2>
                </div>
                <Badge level="cheap" dot>
                  Ušetříš zhruba {savingFormatter.format(recommendation.savingKc)} Kč
                </Badge>
              </div>

              <p className="text-4xl leading-none font-semibold tracking-tight tabular-nums">
                {formatHour(recommendation.startHour)}–
                {formatHour(recommendation.endHour)}
              </p>

              <p className="text-sm text-fg-muted">
                Ušetříš zhruba{' '}
                <span className="font-semibold text-fg tabular-nums">
                  {savingFormatter.format(recommendation.savingKc)} Kč
                </span>{' '}
                oproti spuštění právě teď.
              </p>

              <TimeWindowBar
                startHour={recommendation.startHour}
                endHour={recommendation.endHour}
              />
            </Card>

            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <MetricCard
                  label="Průměrná cena okna"
                  value={formatPrice(recommendation.avgPrice)}
                  unit="Kč/kWh"
                />
                <MetricCard
                  label="Cena teď"
                  value={formatPrice(recommendation.nowPrice)}
                  unit="Kč/kWh"
                />
                {recommendation.pvCoverPct !== undefined && (
                  <MetricCard
                    label="Modelový odhad pokrytí FVE"
                    value={recommendation.pvCoverPct}
                    unit="%"
                  />
                )}
              </div>

              <Button
                variant="secondary"
                className="w-full"
                onClick={() => navigate('/appliances')}
              >
                Upravit spotřebič
              </Button>
              <Button
                variant="ghost"
                className="w-full"
                onClick={() => navigate('/recommendations')}
              >
                Zpět na doporučení
              </Button>
            </div>
          </div>
        )}
    </div>
  )
}
