import { useEffect, useRef, useState } from 'react'
import { Plug, Search, TriangleAlert } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { RecommendationCard } from '../components/domain/RecommendationCard'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { Skeleton } from '../components/ui/Skeleton'
import { getPrices } from '../data/api'
import pvForecast from '../data/pv-forecast.json'
import { useApp } from '../state/AppContext'
import { formatDate } from '../lib/format'
import { getRecommendations } from '../lib/recommend'
import { scalePvProfile } from '../lib/pvProduction'
import type { DayPrices } from '../types'

type PricesState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'empty' }
  | { status: 'ready'; prices: DayPrices }

export function RecommendationsPage() {
  const { state, isReady, storageIssue } = useApp()
  const navigate = useNavigate()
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

  const activeAppliances = state.appliances.filter(
    (appliance) => appliance.enabled,
  )
  const pvProduction =
    state.user?.hasPv && state.user.pv
      ? scalePvProfile(
          pvForecast.profiles[state.user.pv.orientation],
          state.user.pv.kwp,
        )
      : undefined
  const recommendations =
    pricesState.status === 'ready'
      ? getRecommendations(
          pricesState.prices.points,
          state.appliances,
          new Date().getHours(),
          pvProduction,
        )
      : []
  const applianceById = new Map(
    state.appliances.map((appliance) => [appliance.id, appliance]),
  )

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-medium text-fg-muted">
          {pricesState.status === 'ready'
            ? formatDate(new Date(`${pricesState.prices.date}T12:00:00`))
            : 'Úspora'}
        </p>
        <h1 className="mt-1 text-2xl leading-7 font-semibold">Doporučení</h1>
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
          aria-label="Načítají se doporučení"
          className="grid gap-4 lg:grid-cols-2"
        >
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
          <span className="sr-only">Načítají se doporučení…</span>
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
          icon={<TriangleAlert size={28} strokeWidth={2} />}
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
        activeAppliances.length === 0 && (
          <EmptyState
            icon={<Plug size={28} strokeWidth={2} />}
            title="Zatím tu nic není"
            text="Přidej nebo zapni první spotřebič a ukážeme ti, kdy ho pustit."
            action={
              <Button onClick={() => navigate('/appliances')}>
                Přidat spotřebič
              </Button>
            }
          />
        )}

      {isReady &&
        pricesState.status === 'ready' &&
        activeAppliances.length > 0 &&
        recommendations.length === 0 && (
          <EmptyState
            icon={<Search size={28} strokeWidth={2} />}
            title="Žádné doporučení nenalezeno"
            text="Dnes jsme nenašli časové okno s úsporou oproti spuštění právě teď."
          />
        )}

      {isReady &&
        pricesState.status === 'ready' &&
        recommendations.length > 0 && (
          <section aria-label="Doporučená časová okna">
            <div className="grid gap-4 lg:grid-cols-2">
              {recommendations.map((recommendation) => {
                const appliance = applianceById.get(recommendation.applianceId)
                if (!appliance) return null

                return (
                  <RecommendationCard
                    key={recommendation.applianceId}
                    appliance={appliance}
                    recommendation={recommendation}
                  />
                )
              })}
            </div>
          </section>
        )}
    </div>
  )
}
