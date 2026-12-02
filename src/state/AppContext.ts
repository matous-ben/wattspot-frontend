import { createContext, useContext, type Dispatch } from 'react'
import type { AppAction, AppState } from './appState'

export type StorageIssue = {
  operation: 'read' | 'write'
  message: string
}

export type AppContextValue = {
  state: AppState
  dispatch: Dispatch<AppAction>
  isReady: boolean
  storageIssue: StorageIssue | null
}

export const AppContext = createContext<AppContextValue | null>(null)

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used inside AppProvider')
  }
  return context
}
