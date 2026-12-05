import { useEffect, useRef, useState } from 'react'
import { Clock, TriangleAlert } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { PriceChart } from '../components/domain/PriceChart'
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
import type { DayPrices, Level } from '../types'

type Day = 'today' | 'tomorrow'
type PricesState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'not-found' }
  | { status: 'empty' }
  | { status: 'ready'; prices: DayPrices; levels: Level[] }

const dayOptions: { value: Day; label: string }[] = [
  { value: 'today', label: 'Dnes' },
  { value: 'tomorrow', label: 'Zítra' },
]

export function PricesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const showError = searchParams.get('error') === '1'
  const [day, setDay] = useState<Day>('today')
  const [pricesState, setPricesState] = useState<PricesState>({
    status: 'loading',
  })
  const [retryCount, setRetryCount] = useState(0)
  const [successToast, setSuccessToast] = useState(false)
  const showToastOnSuccess = useRef(false)

  useEffect(() => {
    let active = true

    getPrices(day, { simulateError: showError })
      .then((prices) => {
        if (!active) return

        if (prices === null) {
          showToastOnSuccess.current = false
          setPricesState({ status: 'not-found' })
          return
        }

        if (prices.points.length === 0) {
          showToastOnSuccess.current = false
          setPricesState({ status: 'empty' })
          return
        }

        const levels = getLevels(prices.points.map(({ price }) => price))
        setPricesState({ status: 'ready', prices, levels })
        if (showToastOnSuccess.current) {
          setSuccessToast(true)
          showToastOnSuccess.current = false
        }
      })
      .catch(() => {
        if (active) setPricesState({ status: 'error' })
      })

    return () => {
      active = false
    }
  }, [day, retryCount, showError])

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

  const changeDay = (nextDay: Day) => {
    if (nextDay === day) return
    setSuccessToast(false)
    setPricesState({ status: 'loading' })
    setDay(nextDay)
  }

  const readyState =
    pricesState.status === 'ready' ? pricesState : undefined
  const cheapestHours = readyState
    ? readyState.prices.points
        .map((point, index) => ({ point, level: readyState.levels[index] }))
        .sort((a, b) => a.point.price - b.point.price)
        .slice(0, 5)
    : []

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-medium text-fg-muted">
          {readyState
            ? formatDate(new Date(`${readyState.prices.date}T12:00:00`))
            : 'Trh'}
        </p>
        <h1 className="mt-1 text-2xl leading-7 font-semibold">Detail cen</h1>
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

      {pricesState.status === 'loading' && (
        <div
          role="status"
          aria-label="Načítají se ceny"
          className="grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(18rem,5fr)]"
        >
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-72 w-full" />
          <span className="sr-only">Načítají se hodinové ceny…</span>
        </div>
      )}

      {pricesState.status === 'error' && (
        <div className="space-y-4">
          <Alert type="error">
            Ceny se nepodařilo načíst. Zkontroluj připojení a zkus to znovu.
          </Alert>
          <Button onClick={retryLoading}>Zkusit znovu</Button>
        </div>
      )}

      {pricesState.status === 'not-found' && (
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

      {pricesState.status === 'empty' && (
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

      {readyState && (
        <div className="space-y-6 lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(18rem,5fr)] lg:items-start lg:gap-6 lg:space-y-0">
          <div className="space-y-4">
            <PriceChart
              points={readyState.prices.points}
              levels={readyState.levels}
            />
            <p className="text-xs text-fg-muted">Zdroj: OTE-CR</p>
          </div>

          <Card>
            <h2 className="text-xl leading-6 font-semibold">
              Nejlevnější hodiny
            </h2>
            <ol
              aria-label="Pět nejlevnějších hodin"
              className="mt-4 divide-y divide-line"
            >
              {cheapestHours.map(({ point, level }) => (
                <li
                  key={point.hour}
                  className="flex min-h-14 items-center justify-between gap-3 py-2"
                >
                  <span className="text-sm text-fg-muted tabular-nums">
                    {String(point.hour).padStart(2, '0')}:00
                  </span>
                  <span className="text-sm font-semibold tabular-nums">
                    {formatPrice(point.price)} Kč/kWh
                  </span>
                  <Badge level={level} dot>
                    {levelLabel[level]}
                  </Badge>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      )}
    </div>
  )
}
