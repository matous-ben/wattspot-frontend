export type Level = 'negative' | 'cheap' | 'mid' | 'expensive'

export type PricePoint = {
  hour: number
  price: number
}

export type DayPrices = {
  date: string
  points: PricePoint[]
}

export type PvPoint = {
  hour: number
  kw: number
}

export type PvOrientation = 'south' | 'east-west' | 'south-east'

export type OnboardingStep =
  | 'welcome'
  | 'location'
  | 'pv'
  | 'appliances'
  | 'done'

export type PvForecastPoint = {
  hour: number
  kwPerKwp: number
}

export type PvForecast = {
  source: 'mock'
  profiles: Record<PvOrientation, PvForecastPoint[]>
}

export type Appliance = {
  id: string
  name: string
  powerKw: number
  durationH: number
  enabled: boolean
  icon: 'washing-machine' | 'plug' | 'zap'
}

export type User = {
  email: string
  hasPv: boolean
  postalCode: string
  onboardingStep?: OnboardingStep
  pv?: {
    kwp: number
    orientation: PvOrientation
    tiltDeg: number
  }
}

export type Recommendation = {
  applianceId: string
  startHour: number
  endHour: number
  avgPrice: number
  nowPrice: number
  savingKc: number
  pvCoverPct?: number
}
