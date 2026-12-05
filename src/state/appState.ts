import type { Appliance, OnboardingStep, User } from '../types'

export type Theme = 'dark' | 'light'

export type AppState = {
  user: User | null
  isAuthenticated: boolean
  appliances: Appliance[]
  theme: Theme
}

export type AppAction =
  | { type: 'register'; user: User }
  | { type: 'login' }
  | { type: 'logout' }
  | { type: 'setOnboardingStep'; step: OnboardingStep }
  | { type: 'setPostalCode'; postalCode: string }
  | { type: 'setPv'; hasPv: boolean; pv?: NonNullable<User['pv']> }
  | { type: 'addAppliance'; appliance: Appliance }
  | { type: 'updateAppliance'; appliance: Appliance }
  | { type: 'removeAppliance'; id: string }
  | { type: 'toggleAppliance'; id: string }
  | { type: 'setTheme'; theme: Theme }
  | { type: 'hydrate'; state: AppState }

export const initialAppState: AppState = {
  user: null,
  isAuthenticated: false,
  appliances: [],
  theme: 'dark',
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'register':
      return { ...state, user: action.user, isAuthenticated: true }
    case 'login':
      return state.user ? { ...state, isAuthenticated: true } : state
    case 'logout':
      return { ...state, isAuthenticated: false }
    case 'setOnboardingStep':
      if (!state.user) return state
      return {
        ...state,
        user: { ...state.user, onboardingStep: action.step },
      }
    case 'setPostalCode':
      if (!state.user) return state
      return {
        ...state,
        user: { ...state.user, postalCode: action.postalCode },
      }
    case 'setPv':
      if (!state.user) return state
      return {
        ...state,
        user: {
          ...state.user,
          hasPv: action.hasPv,
          pv: action.hasPv ? action.pv ?? state.user.pv : state.user.pv,
        },
      }
    case 'addAppliance':
      return { ...state, appliances: [...state.appliances, action.appliance] }
    case 'updateAppliance':
      return {
        ...state,
        appliances: state.appliances.map((appliance) =>
          appliance.id === action.appliance.id ? action.appliance : appliance,
        ),
      }
    case 'removeAppliance':
      return {
        ...state,
        appliances: state.appliances.filter(
          (appliance) => appliance.id !== action.id,
        ),
      }
    case 'toggleAppliance':
      return {
        ...state,
        appliances: state.appliances.map((appliance) =>
          appliance.id === action.id
            ? { ...appliance, enabled: !appliance.enabled }
            : appliance,
        ),
      }
    case 'setTheme':
      return { ...state, theme: action.theme }
    case 'hydrate':
      return action.state
  }
}
