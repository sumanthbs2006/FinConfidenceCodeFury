import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  TrendingUp,
  ShieldCheck,
  Target,
  Sparkles,
  PieChart,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Lock,
  PlayCircle,
} from 'lucide-react';

export const Landing = () => {
  const { user, signInWithGoogle, signInAsDemoUser, authError, clearError } = useAuth();
  const navigate = useNavigate();
  const [signingIn, setSigningIn] = useState(false);
  const [demoSigningIn, setDemoSigningIn] = useState(false);
  const [localError, setLocalError] = useState('');

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleGoogleSignIn = async () => {
    try {
      setSigningIn(true);
      setLocalError('');
      clearError();
      await signInWithGoogle();
      navigate('/dashboard');
    } catch (err) {
      setLocalError(err.message || 'Sign in failed');
    } finally {
      setSigningIn(false);
    }
  };

  const handleDemoSignIn = async () => {
    try {
      setDemoSigningIn(true);
      setLocalError('');
      clearError();
      await signInAsDemoUser();
      navigate('/dashboard');
    } catch (err) {
      setLocalError(err.message || 'Demo sign in failed');
    } finally {
      setDemoSigningIn(false);
    }
  };

  const featureCards = [
    {
      icon: PieChart,
      title: 'Wealth Office Dashboard',
      description:
        'Aggregate equity, debt MFs, stocks, and SIPs from CSV uploads or instant realistic simulations in one unified view.',
      badge: 'Unified View',
      color: 'from-emerald-500/20 to-teal-500/10 text-emerald-400',
    },
    {
      icon: ShieldCheck,
      title: 'Risk Profile & Mismatch Alerts',
      description:
        'Discover your true risk tolerance (Conservative, Balanced, Aggressive) and get warned if your actual portfolio deviates.',
      badge: 'Anti-Hype',
      color: 'from-blue-500/20 to-cyan-500/10 text-cyan-400',
    },
    {
      icon: Target,
      title: 'Goal-Based Trajectory Math',
      description:
        'Calculate required monthly SIPs with dynamic return estimates and track actual progress against financial milestones.',
      badge: 'Goal Planning',
      color: 'from-purple-500/20 to-indigo-500/10 text-indigo-400',
    },
    {
      icon: Sparkles,
      title: 'Plain-Language AI Insights',
      description:
        'Grounded Claude AI portfolio breakdowns and interactive Q&A that cut through jargon and empower confident decisions.',
      badge: 'Claude AI',
      color: 'from-amber-500/20 to-orange-500/10 text-amber-400',
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col relative overflow-hidden selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Background Ambient Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[450px] bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none -z-10" />

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-[1px] shadow-lg shadow-emerald-500/20">
            <div className="w-full h-full bg-[#0B0F19] rounded-[11px] flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-white">
              Fin<span className="text-emerald-400">Confidence</span>
            </span>
            <span className="hidden sm:inline-block ml-2 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
              WealthTech
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleDemoSignIn}
            disabled={demoSigningIn}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
          >
            <PlayCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span>1-Click Demo</span>
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 flex flex-col items-center text-center">
        {/* Sub-badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-xs font-medium mb-6 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          <span>Bridging the gap between financial literacy & confidence</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-4xl leading-[1.1]">
          Turn Scattered Investments Into{' '}
          <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
            Confident Wealth Intelligence
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-6 text-base sm:text-xl text-slate-400 max-w-2xl font-normal leading-relaxed">
          Stop chasing social media hype and guessing risk. Upload your portfolio or load sample data to unlock risk-profile alignment, goal math, spend diagnostics, and plain-language AI insights.
        </p>

        {/* Error Alert Display */}
        {(localError || authError) && (
          <div className="mt-6 w-full max-w-md p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm flex items-start gap-3 text-left animate-in fade-in zoom-in-95">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-200">Notice</p>
              <p className="text-xs text-amber-300/90 mt-0.5">{localError || authError}</p>
            </div>
          </div>
        )}

        {/* CTA Section */}
        <div className="mt-8 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
          {/* Primary 1-Click Demo Button */}
          <button
            onClick={handleDemoSignIn}
            disabled={demoSigningIn}
            className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-base shadow-xl shadow-emerald-500/25 active:scale-[0.98] transition-all disabled:opacity-75 disabled:cursor-not-allowed group"
          >
            {demoSigningIn ? (
              <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
            ) : (
              <PlayCircle className="w-5 h-5 text-slate-950 group-hover:scale-110 transition-transform" />
            )}
            <span>{demoSigningIn ? 'Launching Workspace...' : 'Explore in 1-Click Demo Mode'}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

          {/* Secondary Google Sign-In */}
          <button
            onClick={handleGoogleSignIn}
            disabled={signingIn}
            className="w-full sm:w-auto flex items-center justify-center gap-3 px-6 py-4 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-white font-semibold text-base border border-slate-700 shadow-xl active:scale-[0.98] transition-all disabled:opacity-75 disabled:cursor-not-allowed"
          >
            {signingIn ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            )}
            <span>Sign in with Google</span>
          </button>
        </div>

        {/* Feature Highlights Pills */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Zero Broker Credentials Required</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Simulated & CSV Data Support</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Instant Risk & Cash Flow Intelligence</span>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mt-16 sm:mt-24 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full text-left">
          {featureCards.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={idx}
                className="glass-panel glass-panel-hover p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center border border-white/5`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      {feature.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2 font-sans">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© 2026 FinConfidence. Built for WealthTech & Investment Solutions.</p>
          <p className="text-slate-500">Simulated portfolio intelligence & risk governance.</p>
        </div>
      </footer>
    </div>
  );
};
