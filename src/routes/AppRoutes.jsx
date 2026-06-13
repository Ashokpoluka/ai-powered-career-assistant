import { Routes, Route } from 'react-router-dom'

// Layouts
import DashboardLayout from '../layouts/DashboardLayout'
import ProtectedRoute from './ProtectedRoute'

// Pages
import LandingPage from '../pages/LandingPage'
import Login from '../pages/Login'
import Register from '../pages/Register'
import ForgotPassword from '../pages/ForgotPassword'
import Dashboard from '../pages/Dashboard'
import AIChat from '../pages/AIChat'
import ResumeAnalyzer from '../pages/ResumeAnalyzer'
import SkillGap from '../pages/SkillGap'
import InterviewPrep from '../pages/InterviewPrep'
import Roadmap from '../pages/Roadmap'
import ProjectRecs from '../pages/ProjectRecs'
import ProfileSettings from '../pages/ProfileSettings'
import NotFound from '../pages/NotFound'

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Protected Dashboard Routes */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/chat" element={<AIChat />} />
        <Route path="/resume" element={<ResumeAnalyzer />} />
        <Route path="/skill-gap" element={<SkillGap />} />
        <Route path="/interview" element={<InterviewPrep />} />
        <Route path="/roadmap" element={<Roadmap />} />
        <Route path="/projects" element={<ProjectRecs />} />
        <Route path="/profile" element={<ProfileSettings />} />
      </Route>

      {/* 404 Not Found */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default AppRoutes
