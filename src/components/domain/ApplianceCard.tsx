import {
  Plug,
  Pencil,
  Trash2,
  WashingMachine,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { Card } from '../ui/Card'
import { IconButton } from '../ui/IconButton'
import { Toggle } from '../ui/Toggle'
import type { Appliance } from '../../types'

type ApplianceCardProps = {
  appliance: Appliance
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
}

const applianceIcons: Record<Appliance['icon'], LucideIcon> = {
  'washing-machine': WashingMachine,
  plug: Plug,
  zap: Zap,
}

const powerFormatter = new Intl.NumberFormat('cs-CZ', {
  maximumFractionDigits: 1,
})

export function ApplianceCard({
  appliance,
  onToggle,
  onEdit,
  onDelete,
}: ApplianceCardProps) {
  const ApplianceIcon = applianceIcons[appliance.icon]

  return (
    <Card className="flex min-h-[72px] items-center gap-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-fg">
        <ApplianceIcon aria-hidden="true" size={24} strokeWidth={2} />
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="break-words text-sm font-semibold text-fg">
          {appliance.name}
        </h2>
        <p className="mt-1 text-xs text-fg-muted tabular-nums">
          {powerFormatter.format(appliance.powerKw)} kW · {appliance.durationH} h
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <Toggle
          checked={appliance.enabled}
          onChange={onToggle}
          label={`${appliance.enabled ? 'Vypnout' : 'Zapnout'} ${appliance.name}`}
        />
        <IconButton
          icon={<Pencil size={20} strokeWidth={2} />}
          label={`Upravit ${appliance.name}`}
          variant="ghost"
          onClick={onEdit}
        />
        <IconButton
          icon={<Trash2 size={20} strokeWidth={2} />}
          label={`Smazat ${appliance.name}`}
          variant="ghost"
          onClick={onDelete}
        />
      </div>
    </Card>
  )
}
