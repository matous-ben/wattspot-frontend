import { useState } from 'react'
import { Badge } from '../ui/Badge'
import { formatPrice } from '../../lib/format'
import { levelLabel } from '../../lib/priceLevels'
import type { Level, PricePoint } from '../../types'

type PriceChartProps = {
  points: PricePoint[]
  levels: Level[]
  nowHour?: number
}

const levelClasses: Record<Level, string> = {
  negative: 'bg-negative',
  cheap: 'bg-cheap',
  mid: 'bg-mid',
  expensive: 'bg-expensive',
}

const legendLevels: Level[] = ['cheap', 'mid', 'expensive', 'negative']

export function PriceChart({ points, levels, nowHour }: PriceChartProps) {
  const [selectedHour, setSelectedHour] = useState<number | null>(null)
  const minPrice = Math.min(0, ...points.map(({ price }) => price))
  const maxPrice = Math.max(0, ...points.map(({ price }) => price))
  const priceRange = maxPrice - minPrice || 1
  const zeroPosition = (maxPrice / priceRange) * 100
  const selectedIndex = points.findIndex(({ hour }) => hour === selectedHour)
  const selectedPoint = points[selectedIndex]

  return (
    <section
      aria-label="Hodinové ceny elektřiny"
      className="rounded-2xl border border-line bg-surface p-4"
    >
      <h2 className="text-xl leading-6 font-semibold">Ceny po hodinách</h2>
      <div className="relative mt-5">
        <div className="relative flex h-40 gap-0.5 md:h-48 lg:h-64">
          {points.map((point, index) => (
            <button
              key={point.hour}
              type="button"
              onClick={() => setSelectedHour(point.hour)}
              aria-label={`${String(point.hour).padStart(2, '0')}:00, ${formatPrice(point.price)} Kč/kWh, ${levelLabel[levels[index]]}`}
              aria-pressed={selectedHour === point.hour}
              className="group relative h-full min-w-0 flex-1 focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              <span
                aria-hidden="true"
                className={`absolute left-0 w-full min-w-1 transition-[top,height] duration-300 motion-reduce:transition-none ${point.price < 0 ? 'rounded-b-sm' : 'rounded-t-sm'} ${levelClasses[levels[index]]} ${
                  selectedHour === point.hour ? 'opacity-100' : 'opacity-80 group-hover:opacity-100'
                }`}
                style={{
                  top: `${point.price < 0 ? zeroPosition : zeroPosition - (point.price / priceRange) * 100}%`,
                  height: `${(Math.abs(point.price) / priceRange) * 100}%`,
                }}
              />
            </button>
          ))}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 z-10 border-t border-fg-muted/70"
            style={{ top: `${zeroPosition}%` }}
          />
          {nowHour !== undefined && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 z-10 w-px bg-accent"
              style={{ left: `${((nowHour + 0.5) / points.length) * 100}%` }}
            >
              <span className="absolute -top-5 -left-3 rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-on-accent">
                Teď
              </span>
            </div>
          )}
        </div>
        <div
          aria-hidden="true"
          className="mt-2 flex justify-between text-xs font-medium text-fg-muted tabular-nums"
        >
          {['00', '06', '12', '18', '24'].map((hour) => (
            <span key={hour}>{hour}</span>
          ))}
        </div>
      </div>

      {selectedPoint && (
        <div
          aria-live="polite"
          className="mt-4 flex min-h-11 items-center justify-between gap-3 rounded-xl bg-surface-2 px-3 py-2"
        >
          <span className="text-sm text-fg-muted">
            {String(selectedPoint.hour).padStart(2, '0')}:00
          </span>
          <span className="text-sm font-semibold tabular-nums">
            {formatPrice(selectedPoint.price)} Kč/kWh
          </span>
          <Badge level={levels[selectedIndex]} dot>
            {levelLabel[levels[selectedIndex]]}
          </Badge>
        </div>
      )}

      <div aria-label="Legenda cen" className="mt-4 flex flex-wrap gap-2">
        {legendLevels.map((level) => (
          <Badge key={level} level={level} dot>
            {levelLabel[level]}
          </Badge>
        ))}
      </div>
    </section>
  )
}
