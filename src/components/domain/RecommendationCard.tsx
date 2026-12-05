import { Plug, Sparkles, WashingMachine, Zap, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../ui/Badge'
import { Card } from '../ui/Card'
import { formatPrice } from '../../lib/format'
import { TimeWindowBar } from './TimeWindowBar'
import type { Appliance, Recommendation } from '../../types'

type RecommendationCardProps = {
  appliance: Appliance
  recommendation: Recommendation
}

const applianceIcons: Record<Appliance['icon'], LucideIcon> = {
  'washing-machine': WashingMachine,
  plug: Plug,
  zap: Zap,
}

const savingFormatter = new Intl.NumberFormat('cs-CZ', {
  maximumFractionDigits: 0,
})

function formatHour(hour: number) {
  return `${String(hour).padStart(2, '0')}:00`
}

export function RecommendationCard({
  appliance,
  recommendation,
}: RecommendationCardProps) {
  const ApplianceIcon = applianceIcons[appliance.icon]

  return (
    <Card className="space-y-4">
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-fg">
          <ApplianceIcon aria-hidden="true" size={24} strokeWidth={2} />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold">{appliance.name}</h2>
          <p className="mt-1 text-xs text-fg-muted tabular-nums">
            {new Intl.NumberFormat('cs-CZ', {
              maximumFractionDigits: 1,
            }).format(appliance.powerKw)}{' '}
            kW · {appliance.durationH} h
          </p>
        </div>
        <Badge level="cheap" dot>
          Ušetříš zhruba {savingFormatter.format(recommendation.savingKc)} Kč
        </Badge>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-semibold tabular-nums">
          {formatHour(recommendation.startHour)}–{formatHour(recommendation.endHour)}
        </p>
        <TimeWindowBar
          startHour={recommendation.startHour}
          endHour={recommendation.endHour}
        />
      </div>

      <p className="text-sm text-fg-muted tabular-nums">
        Průměrná cena {formatPrice(recommendation.avgPrice)} Kč/kWh
      </p>

      {recommendation.pvCoverPct !== undefined && (
        <p className="text-sm text-fg-muted tabular-nums">
          Modelový odhad FVE pokryje zhruba{' '}
          <span className="font-semibold text-fg">
            {recommendation.pvCoverPct} %
          </span>{' '}
          spotřeby v tomto okně.
        </p>
      )}

      <Link
        to={`/recommendations/${appliance.id}`}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-accent hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
      >
        <Sparkles aria-hidden="true" size={20} strokeWidth={2} />
        Zobrazit detail
      </Link>
    </Card>
  )
}
