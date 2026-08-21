import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Landing } from './pages/Landing';
import { Dashboard } from './pages/Dashboard';
import { MyHoldings } from './pages/MyHoldings';
import { Goals } from './pages/Goals';
import { SpendAnalysis } from './pages/SpendAnalysis';
import { Onboarding } from './pages/Onboarding';
import { RiskResult } from './pages/RiskResult';
import { Settings } from './pages/Settings';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Landing & Login Pages */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Landing initialMode="signin" />} />
          <Route path="/register" element={<Landing initialMode="signup" />} />

          {/* Onboarding Risk Quiz */}
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute requireProfile={false}>
                <Onboarding />
              </ProtectedRoute>
            }
          />

          {/* Risk Evaluation Result */}
          <Route
            path="/risk-result"
            element={
              <ProtectedRoute requireProfile={false}>
                <RiskResult />
              </ProtectedRoute>
            }
          />

          {/* Settings & Profile */}
          <Route
            path="/settings"
            element={
              <ProtectedRoute requireProfile={false}>
                <Settings />
              </ProtectedRoute>
            }
          />

          {/* Protected Wealth Office Dashboard Page */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute requireProfile={true}>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Protected My Holdings & Shares Page */}
          <Route
            path="/holdings"
            element={
              <ProtectedRoute requireProfile={true}>
                <MyHoldings />
              </ProtectedRoute>
            }
          />

          {/* Protected Goal Planning Page */}
          <Route
            path="/goals"
            element={
              <ProtectedRoute requireProfile={true}>
                <Goals />
              </ProtectedRoute>
            }
          />

          {/* Protected Spend Analysis Page */}
          <Route
            path="/spend"
            element={
              <ProtectedRoute requireProfile={true}>
                <SpendAnalysis />
              </ProtectedRoute>
            }
          />

          {/* Catch-all fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
