type TimeWindowBarProps = {
  startHour: number
  endHour: number
}

function formatHour(hour: number) {
  return `${String(hour).padStart(2, '0')}:00`
}

export function TimeWindowBar({
  startHour,
  endHour,
}: TimeWindowBarProps) {
  const left = Math.max(0, Math.min(100, (startHour / 24) * 100))
  const width = Math.max(0, Math.min(100 - left, ((endHour - startHour) / 24) * 100))

  return (
    <div
      role="img"
      aria-label={`Doporučené okno ${formatHour(startHour)} až ${formatHour(endHour)}`}
    >
      <div className="relative h-2 rounded-full bg-surface-2">
        <span
          aria-hidden="true"
          className="absolute top-0 h-full rounded-full bg-cheap"
          style={{ left: `${left}%`, width: `${width}%` }}
        />
      </div>
      <div
        aria-hidden="true"
        className="mt-2 flex justify-between text-xs font-medium text-fg-muted tabular-nums"
      >
        <span>00:00</span>
        <span>24:00</span>
      </div>
    </div>
  )
}
