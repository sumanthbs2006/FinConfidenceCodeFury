import React, { useEffect, useRef } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Landing } from './pages/Landing';
import { Dashboard } from './pages/Dashboard';
import { MyHoldings } from './pages/MyHoldings';
import { Goals } from './pages/Goals';
import { SpendAnalysis } from './pages/SpendAnalysis';
import { MarketExplorer } from './pages/MarketExplorer';
import { StockProjectionSimulator } from './pages/StockProjectionSimulator';
import { Onboarding } from './pages/Onboarding';
import { RiskResult } from './pages/RiskResult';
import { Settings } from './pages/Settings';

// Global flag ensuring refresh check runs strictly ONCE on page load
let hasHandledInitialReload = false;

function RefreshResetToWealthOffice({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Only check reload once per browser page lifecycle
    if (hasHandledInitialReload) return;
    hasHandledInitialReload = true;

    try {
      const navEntries = window.performance?.getEntriesByType?.('navigation');
      const isReload =
        (navEntries && navEntries[0]?.type === 'reload') ||
        window.performance?.navigation?.type === 1;

      const publicOrOnboardingPaths = [
        '/',
        '/login',
        '/register',
        '/onboarding',
        '/risk-result',
      ];

      // If browser was hard-refreshed and user is on a sub-page, reset to Wealth Office
      if (
        isReload &&
        !publicOrOnboardingPaths.includes(location.pathname) &&
        location.pathname !== '/dashboard'
      ) {
        navigate('/dashboard', { replace: true });
      }
    } catch (e) {
      console.warn('Navigation check error:', e);
    }
  }, []); // Run ONLY once on initial mount, never on client-side route transitions

  return children;
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <RefreshResetToWealthOffice>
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

            {/* Protected Market & Candlestick Explorer Page */}
            <Route
              path="/market"
              element={
                <ProtectedRoute requireProfile={true}>
                  <MarketExplorer />
                </ProtectedRoute>
              }
            />

            {/* Protected Stock Appreciation & Growth Simulator Page */}
            <Route
              path="/simulator"
              element={
                <ProtectedRoute requireProfile={true}>
                  <StockProjectionSimulator />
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
        </RefreshResetToWealthOffice>
      </AuthProvider>
    </Router>
  );
}

export default App;
