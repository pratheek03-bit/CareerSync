import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AuthCallbackPage } from './pages/AuthCallbackPage';
import { AuthOnboardingPage } from './pages/AuthOnboardingPage';
import { CandidateDashboardPage } from './pages/CandidateDashboardPage';
import { EmployerDashboardPage } from './pages/EmployerDashboardPage';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<AuthOnboardingPage />} />
              <Route path="/auth" element={<AuthOnboardingPage />} />
              <Route path="/auth/callback" element={<AuthCallbackPage />} />
              <Route
                path="/auth/reset-password"
                element={<AuthOnboardingPage initialView="reset-password" />}
              />

              <Route path="/candidate" element={<Navigate to="/candidate/dashboard" replace />} />
              <Route
                path="/candidate/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['candidate']}>
                    <CandidateDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/candidate/:tab"
                element={
                  <ProtectedRoute allowedRoles={['candidate']}>
                    <CandidateDashboardPage />
                  </ProtectedRoute>
                }
              />

              <Route path="/employer" element={<Navigate to="/employer/dashboard" replace />} />
              <Route
                path="/employer/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['employer']}>
                    <EmployerDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employer/:tab"
                element={
                  <ProtectedRoute allowedRoles={['employer']}>
                    <EmployerDashboardPage />
                  </ProtectedRoute>
                }
              />

              <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/:tab"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
