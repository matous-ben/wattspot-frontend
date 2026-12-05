import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Clock, Plug, Search, TriangleAlert } from 'lucide-react'
import { PriceChart } from '../components/domain/PriceChart'
import { RecommendationCard } from '../components/domain/RecommendationCard'
import { Alert } from '../components/ui/Alert'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { Skeleton } from '../components/ui/Skeleton'
import { getPrices } from '../data/api'
import { formatDate, formatPrice } from '../lib/format'
import { getLevels, levelLabel } from '../lib/priceLevels'
import { getRecommendations } from '../lib/recommend'
import { scalePvProfile } from '../lib/pvProduction'
import { useApp } from '../state/AppContext'
import pvForecast from '../data/pv-forecast.json'
import type { DayPrices, Level } from '../types'

type Day = 'today' | 'tomorrow'
type DashboardState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'not-found' }
  | { status: 'empty' }
  | { status: 'ready'; prices: DayPrices; levels: Level[] }

const dayOptions: { value: Day; label: string }[] = [
  { value: 'today', label: 'Dnes' },
  { value: 'tomorrow', label: 'Zítra' },
]

export function DashboardPage() {
  const { state, isReady } = useApp()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const showError = searchParams.get('error') === '1'
  const showEmpty = searchParams.get('empty') === '1'
  const [day, setDay] = useState<Day>('today')
  const [dashboardState, setDashboardState] = useState<DashboardState>({
    status: showEmpty ? 'empty' : 'loading',
  })
  const [successToast, setSuccessToast] = useState(false)
  const [retryCount, setRetryCount] = useState(0)
  const showToastOnSuccess = useRef(false)

  useEffect(() => {
    let active = true

    if (!isReady) {
      return () => {
        active = false
      }
    }

    if (showEmpty) {
      return () => {
        active = false
      }
    }

    getPrices(day, { simulateError: showError })
      .then((prices) => {
        if (!active) return

        if (prices === null) {
          showToastOnSuccess.current = false
          setDashboardState({ status: 'not-found' })
          return
        }

        if (prices.points.length === 0) {
          showToastOnSuccess.current = false
          setDashboardState({ status: 'empty' })
          return
        }

        const levels = getLevels(prices.points.map(({ price }) => price))
        setDashboardState({ status: 'ready', prices, levels })
        if (showToastOnSuccess.current) {
          setSuccessToast(true)
          showToastOnSuccess.current = false
        }
      })
      .catch(() => {
        if (active) setDashboardState({ status: 'error' })
      })

    return () => {
      active = false
    }
  }, [day, isReady, retryCount, showEmpty, showError])

  useEffect(() => {
    if (!successToast) return
    const timeoutId = window.setTimeout(() => setSuccessToast(false), 2500)
    return () => window.clearTimeout(timeoutId)
  }, [successToast])

  const retryLoading = () => {
    showToastOnSuccess.current = dashboardState.status === 'error'
    setDashboardState({ status: 'loading' })
    if (showError || showEmpty) {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete('error')
      nextParams.delete('empty')
      setSearchParams(nextParams, { replace: true })
      return
    }
    setRetryCount((count) => count + 1)
  }

  const changeDay = (nextDay: Day) => {
    if (nextDay === day) return
    setSuccessToast(false)
    setDashboardState({
      status: showEmpty ? 'empty' : 'loading',
    })
    setDay(nextDay)
  }

  const readyState =
    dashboardState.status === 'ready' ? dashboardState : undefined
  const selectedPoint = readyState
    ? day === 'today'
      ? readyState.prices.points.find(
          ({ hour }) => hour === new Date().getHours(),
        ) ?? readyState.prices.points[0]
      : readyState.prices.points.reduce((lowest, point) =>
          point.price < lowest.price ? point : lowest,
        )
    : undefined
  const selectedIndex =
    readyState && selectedPoint
      ? readyState.prices.points.indexOf(selectedPoint)
      : -1
  const selectedLevel =
    selectedIndex >= 0 ? readyState?.levels[selectedIndex] : undefined
  const pvProduction =
    state.user?.hasPv && state.user.pv
      ? scalePvProfile(
          pvForecast.profiles[state.user.pv.orientation],
          state.user.pv.kwp,
        )
      : undefined
  const recommendations = readyState
    ? getRecommendations(
        readyState.prices.points,
        state.appliances,
        new Date().getHours(),
        pvProduction,
      )
    : []
  const bestRecommendation = [...recommendations].sort(
    (first, second) => second.savingKc - first.savingKc,
  )[0]
  const recommendedAppliance = state.appliances.find(
    ({ id }) => id === bestRecommendation?.applianceId,
  )
  const hasEnabledAppliances = state.appliances.some(
    (appliance) => appliance.enabled,
  )

  return (
    <div className="space-y-6">
      <header>
        {readyState ? (
          <p className="text-sm font-medium text-fg-muted">
            {formatDate(new Date(`${readyState.prices.date}T12:00:00`))}
          </p>
        ) : (
          <p className="text-sm font-medium text-fg-muted">Ceny elektřiny</p>
        )}
        <h1 className="mt-1 text-2xl leading-7 font-semibold">Přehled cen</h1>
      </header>

      <SegmentedControl
        label="Zobrazit ceny"
        options={dayOptions}
        value={day}
        onChange={changeDay}
      />

      {successToast && (
        <Alert type="success">Ceny se podařilo načíst.</Alert>
      )}

      {dashboardState.status === 'loading' && (
        <div
          role="status"
          aria-label="Načítají se ceny"
          className="space-y-4"
        >
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-72 w-full" />
          <span className="sr-only">Načítají se ceny elektřiny…</span>
        </div>
      )}

      {dashboardState.status === 'error' && (
        <div className="space-y-4">
          <Alert type="error">
            Ceny se nepodařilo načíst. Zkontroluj připojení a zkus to znovu.
          </Alert>
          <Button onClick={retryLoading}>Zkusit znovu</Button>
        </div>
      )}

      {dashboardState.status === 'not-found' && (
        <EmptyState
          icon={<Clock size={28} strokeWidth={2} />}
          title="Ceny na zítra ještě nejsou"
          text="OTE je zveřejňuje obvykle odpoledne."
          action={
            <Button
              variant="secondary"
              onClick={() => changeDay('today')}
            >
              Zobrazit dnešek
            </Button>
          }
        />
      )}

      {dashboardState.status === 'empty' && (
        <EmptyState
          icon={<TriangleAlert size={28} strokeWidth={2} />}
          title="Ceny nejsou k dispozici"
          text="Pro tento den zatím nemáme žádné hodinové ceny."
          action={
            <Button variant="secondary" onClick={retryLoading}>
              Načíst znovu
            </Button>
          }
        />
      )}

      {readyState && selectedPoint && selectedLevel && (
        <>
          <Card className="space-y-2">
            <p className="text-sm text-fg-muted">
              {day === 'today'
                ? 'Aktuální cena'
                : 'Nejlevnější hodina zítra'}
            </p>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <p className="text-5xl leading-[1] font-semibold tracking-[-0.02em] tabular-nums">
                {formatPrice(selectedPoint.price)}
                <span className="ml-2 text-base font-medium tracking-normal text-fg-muted">
                  Kč/kWh
                </span>
              </p>
              <Badge level={selectedLevel} dot>
                {levelLabel[selectedLevel]}
              </Badge>
            </div>
            {day === 'tomorrow' && (
              <p className="text-sm text-fg-muted">
                Nejlevnější hodina: {String(selectedPoint.hour).padStart(2, '0')}:00
              </p>
            )}
          </Card>

          <PriceChart
            points={readyState.prices.points}
            levels={readyState.levels}
            nowHour={day === 'today' ? new Date().getHours() : undefined}
            production={pvProduction}
          />
          {state.user && (
            <section aria-label="Doporučené okno">
              <h2 className="mb-3 text-xl leading-6 font-semibold">
                Doporučené okno
              </h2>
              {bestRecommendation && recommendedAppliance ? (
                <RecommendationCard
                  appliance={recommendedAppliance}
                  recommendation={bestRecommendation}
                />
              ) : !hasEnabledAppliances ? (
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
              ) : (
                <EmptyState
                  icon={<Search size={28} strokeWidth={2} />}
                  title="Žádné doporučení nenalezeno"
                  text="Pro vybraný den jsme nenašli časové okno s úsporou oproti spuštění právě teď."
                />
              )}
            </section>
          )}
          <p className="text-xs text-fg-muted">Zdroj: OTE-CR</p>
        </>
      )}
    </div>
  )
}
