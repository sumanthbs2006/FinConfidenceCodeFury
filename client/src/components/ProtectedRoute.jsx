import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children, requireProfile = true }) => {
  const { user, mongoUser, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0F19] flex flex-col items-center justify-center text-slate-300">
        <div className="relative flex items-center justify-center">
          <div className="w-16 h-16 rounded-full border-2 border-emerald-500/20 border-t-emerald-500 animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 blur-sm" />
          </div>
        </div>
        <p className="mt-4 text-sm font-medium text-slate-400 animate-pulse">
          Verifying secure session...
        </p>
      </div>
    );
  }

  // Not authenticated -> redirect to Landing
  if (!user) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // First-time user with no risk profile -> force redirect to /onboarding
  if (requireProfile && (!mongoUser || mongoUser.riskProfile === null)) {
    // Only redirect if not already on /onboarding
    if (location.pathname !== '/onboarding') {
      return <Navigate to="/onboarding" replace />;
    }
  }

  return children;
};
