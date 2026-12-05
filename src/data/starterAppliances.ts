import type { Appliance } from '../types'

export const starterAppliances: Appliance[] = [
  {
    id: 'starter-washer',
    name: 'Pračka',
    powerKw: 2,
    durationH: 2,
    enabled: true,
    icon: 'washing-machine',
  },
  {
    id: 'starter-dishwasher',
    name: 'Myčka',
    powerKw: 1.8,
    durationH: 2,
    enabled: true,
    icon: 'plug',
  },
  {
    id: 'starter-water-heater',
    name: 'Bojler',
    powerKw: 2.2,
    durationH: 3,
    enabled: true,
    icon: 'zap',
  },
]
