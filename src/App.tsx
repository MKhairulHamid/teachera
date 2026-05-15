import type { ReactElement } from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'

import { LandingPage } from './pages/public/LandingPage'
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage'
import { OnboardingPage } from './pages/educator/OnboardingPage'
import { DashboardPage as EducatorDashboard } from './pages/educator/DashboardPage'
import { StagePage } from './pages/educator/StagePage'
import { PeerReviewPage } from './pages/educator/PeerReviewPage'
import { ProfilePage } from './pages/educator/ProfilePage'
import { BrowsePage } from './pages/parent/BrowsePage'
import { ParentDashboardPage } from './pages/parent/DashboardPage'
import { TutorProfilePage } from './pages/public/TutorProfilePage'

function RequireAuth({ children, role }: { children: ReactElement; role?: string }) {
  const { session, profile, loading } = useAuth()
  if (loading) return null
  if (!session) return <Navigate to="/login" replace />
  if (role && profile?.role !== role) return <Navigate to="/" replace />
  return children
}

function RequireGuest({ children }: { children: ReactElement }) {
  const { session, loading } = useAuth()
  if (loading) return null
  if (session) return <Navigate to="/" replace />
  return children
}

export default function App() {
  const { profile, loading } = useAuth()
  if (loading) return null

  return (
    <HashRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/browse" element={<BrowsePage />} />
        <Route path="/tutors/:id" element={<TutorProfilePage />} />

        {/* Auth (guest only) */}
        <Route path="/login" element={<RequireGuest><LoginPage /></RequireGuest>} />
        <Route path="/register" element={<RequireGuest><RegisterPage /></RequireGuest>} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />

        {/* Educator */}
        <Route path="/educator/onboarding" element={
          <RequireAuth role="educator"><OnboardingPage /></RequireAuth>
        } />
        <Route path="/educator/dashboard" element={
          <RequireAuth role="educator"><EducatorDashboard /></RequireAuth>
        } />
        <Route path="/educator/stage/:id" element={
          <RequireAuth role="educator"><StagePage /></RequireAuth>
        } />
        <Route path="/educator/peer-reviews" element={
          <RequireAuth role="educator"><PeerReviewPage /></RequireAuth>
        } />
        <Route path="/educator/profile" element={
          <RequireAuth role="educator"><ProfilePage /></RequireAuth>
        } />

        {/* Parent */}
        <Route path="/parent/dashboard" element={
          <RequireAuth role="parent"><ParentDashboardPage /></RequireAuth>
        } />

        {/* Catch-all: redirect to role home */}
        <Route path="*" element={
          profile?.role === 'educator' ? <Navigate to="/educator/dashboard" replace />
          : profile?.role === 'parent' ? <Navigate to="/parent/dashboard" replace />
          : <Navigate to="/" replace />
        } />
      </Routes>
    </HashRouter>
  )
}
