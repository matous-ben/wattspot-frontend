import {
  useEffect,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { AppContext } from './AppContext'
import {
  appReducer,
  initialAppState,
  type AppState,
} from './appState'
import type { Appliance, User } from '../types'
import type { StorageIssue } from './AppContext'

type AppProviderProps = {
  children: ReactNode
}

const storageKey = 'wattspot'
type StoredAppState = Omit<AppState, 'isAuthenticated'> & {
  isAuthenticated?: boolean
}

export function AppProvider({ children }: AppProviderProps) {
  const [state, dispatch] = useReducer(appReducer, initialAppState)
  const [isReady, setIsReady] = useState(false)
  const [storageIssue, setStorageIssue] = useState<StorageIssue | null>(null)
  const canPersist = useRef(false)

  useEffect(() => {
    let active = true

    void Promise.resolve().then(() => {
      const result = readStoredState()
      if (!active) return

      if (result.issue) {
        canPersist.current = false
        setStorageIssue(result.issue)
      } else {
        canPersist.current = true
        dispatch({ type: 'hydrate', state: result.state })
      }
      setIsReady(true)
    })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme
  }, [state.theme])

  useEffect(() => {
    if (!isReady || !canPersist.current) return
    let active = true

    void Promise.resolve().then(() => {
      if (!active) return

      try {
        window.localStorage.setItem(storageKey, JSON.stringify(state))
        setStorageIssue(null)
      } catch {
        setStorageIssue({
          operation: 'write',
          message:
            'Změny se nepodařilo uložit. Zůstanou dostupné jen do zavření stránky.',
        })
      }
    })

    return () => {
      active = false
    }
  }, [isReady, state])

  return (
    <AppContext.Provider value={{ state, dispatch, isReady, storageIssue }}>
      {children}
    </AppContext.Provider>
  )
}

function readStoredState(): { state: AppState; issue: StorageIssue | null } {
  let storedValue: string | null

  try {
    storedValue = window.localStorage.getItem(storageKey)
  } catch {
    return {
      state: initialAppState,
      issue: {
        operation: 'read',
        message:
          'Uložená data se nepodařilo načíst. Změny budou dostupné jen do zavření stránky.',
      },
    }
  }

  if (storedValue === null) {
    return { state: initialAppState, issue: null }
  }

  let parsedValue: unknown
  try {
    parsedValue = JSON.parse(storedValue)
  } catch {
    return {
      state: initialAppState,
      issue: {
        operation: 'read',
        message:
          'Uložená data mají neplatný formát. Původní data zůstala zachována.',
      },
    }
  }

  if (!isAppState(parsedValue)) {
    return {
      state: initialAppState,
      issue: {
        operation: 'read',
        message:
          'Uložená data mají neplatný formát. Původní data zůstala zachována.',
      },
    }
  }

  return {
    state: {
      ...parsedValue,
      isAuthenticated: parsedValue.isAuthenticated ?? Boolean(parsedValue.user),
    },
    issue: null,
  }
}

function isAppState(value: unknown): value is StoredAppState {
  if (!isRecord(value)) return false
  const isValidUser = value.user === null || isUser(value.user)
  const isValidAppliances =
    Array.isArray(value.appliances) && value.appliances.every(isAppliance)

  return (
    isValidUser &&
    isValidAppliances &&
    (value.isAuthenticated === undefined ||
      typeof value.isAuthenticated === 'boolean') &&
    (value.theme === 'dark' || value.theme === 'light')
  )
}

function isUser(value: unknown): value is User {
  if (!isRecord(value)) return false
  const isOnboardingStep =
    value.onboardingStep === undefined ||
    value.onboardingStep === 'welcome' ||
    value.onboardingStep === 'location' ||
    value.onboardingStep === 'pv' ||
    value.onboardingStep === 'appliances' ||
    value.onboardingStep === 'done'
  const pvIsValid =
    value.pv === undefined ||
    (isRecord(value.pv) &&
      typeof value.pv.kwp === 'number' &&
      Number.isFinite(value.pv.kwp) &&
      (value.pv.orientation === 'south' ||
        value.pv.orientation === 'east-west' ||
        value.pv.orientation === 'south-east') &&
      typeof value.pv.tiltDeg === 'number' &&
      Number.isFinite(value.pv.tiltDeg))

  return (
    typeof value.email === 'string' &&
    typeof value.hasPv === 'boolean' &&
    typeof value.postalCode === 'string' &&
    isOnboardingStep &&
    pvIsValid
  )
}

function isAppliance(value: unknown): value is Appliance {
  if (!isRecord(value)) return false

  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.powerKw === 'number' &&
    Number.isFinite(value.powerKw) &&
    typeof value.durationH === 'number' &&
    Number.isFinite(value.durationH) &&
    typeof value.enabled === 'boolean' &&
    (value.icon === 'washing-machine' ||
      value.icon === 'plug' ||
      value.icon === 'zap')
  )
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
