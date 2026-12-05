import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { AppliancesPage } from './pages/AppliancesPage'
import { DashboardPage } from './pages/DashboardPage'
import { PricesPage } from './pages/PricesPage'
import { RecommendationDetailPage } from './pages/RecommendationDetailPage'
import { RecommendationsPage } from './pages/RecommendationsPage'
import { SettingsPage } from './pages/SettingsPage'
import { ProfilePage } from './pages/ProfilePage'
import { ComponentPreviewPage } from './pages/ComponentPreviewPage'
import { RegistrationPage } from './pages/RegistrationPage'
import { LandingPage } from './pages/LandingPage'
import { DemoPage } from './pages/DemoPage'
import { LoginPage } from './pages/LoginPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { WelcomePage } from './pages/onboarding/WelcomePage'
import { LocationPage } from './pages/onboarding/LocationPage'
import { PvPage } from './pages/onboarding/PvPage'
import { OnboardingAppliancesPage } from './pages/onboarding/AppliancesPage'
import { DonePage } from './pages/onboarding/DonePage'
import { OnboardingGuard } from './components/layout/OnboardingGuard'
import { ProtectedRoute } from './components/layout/ProtectedRoute'
import { WizardLayout } from './components/layout/WizardLayout'

const developmentRoutes = import.meta.env.DEV
  ? [{ path: '__preview', element: <ComponentPreviewPage /> }]
  : []

export const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/demo', element: <DemoPage /> },
  { path: '/register', element: <RegistrationPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  {
    element: <OnboardingGuard />,
    children: [
      {
        path: '/onboarding',
        element: <WizardLayout />,
        children: [
          { path: 'welcome', element: <WelcomePage /> },
          { path: 'location', element: <LocationPage /> },
          { path: 'pv', element: <PvPage /> },
          { path: 'appliances', element: <OnboardingAppliancesPage /> },
          { path: 'done', element: <DonePage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'prices', element: <PricesPage /> },
          { path: 'recommendations', element: <RecommendationsPage /> },
          {
            path: 'recommendations/:id',
            element: <RecommendationDetailPage />,
          },
          { path: 'appliances', element: <AppliancesPage /> },
          { path: 'settings', element: <SettingsPage /> },
          { path: 'profile', element: <ProfilePage /> },
          ...developmentRoutes,
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
