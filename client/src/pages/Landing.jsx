import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Mail,
  User,
  KeyRound,
  LogIn,
  UserPlus,
  LogOut,
} from 'lucide-react';

export const Landing = ({ initialMode = 'signin' }) => {
  const {
    user,
    mongoUser,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    signInAsDemoUser,
    signOutUser,
    authError,
    clearError,
  } = useAuth();
  const navigate = useNavigate();

  // Auth Form State
  const [authMode, setAuthMode] = useState(initialMode); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');

  const routeUserAfterAuth = (authResult) => {
    const profile = authResult?.profile || mongoUser;
    if (!profile || profile.riskProfile === null) {
      // New user without calibrated risk profile -> MUST complete the quiz!
      navigate('/onboarding');
    } else {
      // Returning user with completed quiz -> Go directly to Wealth Office!
      navigate('/dashboard');
    }
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setLocalError('Please fill in both email and password.');
      return;
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }

    try {
      setSubmitting(true);
      setLocalError('');
      clearError();

      let result;
      if (authMode === 'signup') {
        result = await signUpWithEmail(email.trim(), password, name.trim());
      } else {
        result = await signInWithEmail(email.trim(), password);
      }

      routeUserAfterAuth(result);
    } catch (err) {
      if (err.message && (err.message.includes('Invalid email') || err.message.includes('not found'))) {
        setLocalError(`Account not found. Click "Create Account" tab above to register this email with any password!`);
      } else {
        setLocalError(err.message || 'Authentication failed.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setSubmitting(true);
      setLocalError('');
      clearError();
      const result = await signInWithGoogle();
      routeUserAfterAuth(result);
    } catch (err) {
      setLocalError(err.message || 'Google sign in failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoSignIn = async () => {
    try {
      setSubmitting(true);
      setLocalError('');
      clearError();
      const result = await signInAsDemoUser();
      routeUserAfterAuth(result);
    } catch (err) {
      setLocalError(err.message || 'Demo sign in failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    setLocalError('');
    clearError();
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
        'Grounded Gemini AI portfolio breakdowns and interactive Q&A that cut through jargon and empower confident decisions.',
      badge: 'Gemini AI',
      color: 'from-amber-500/20 to-orange-500/10 text-amber-400',
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col relative overflow-hidden selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Background Ambient Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="absolute top-1/3 left-1/4 w-[450px] h-[450px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none -z-10" />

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
          {user ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => routeUserAfterAuth({ profile: mongoUser })}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold shadow-md hover:bg-emerald-400 transition-colors"
              >
                {mongoUser?.riskProfile ? 'Go to Dashboard' : 'Complete Quiz'}
              </button>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 text-xs font-medium border border-slate-700 transition-colors"
                title="Sign out of current account"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              onClick={handleDemoSignIn}
              disabled={submitting}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30 transition-colors"
            >
              <PlayCircle className="w-3.5 h-3.5" />
              <span>1-Click Demo</span>
            </button>
          )}
        </div>
      </header>

      {/* Hero & Auth Section */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col lg:flex-row items-center justify-between gap-12">
        {/* Left: Value Proposition */}
        <div className="flex-1 text-center lg:text-left">
          {/* Sub-badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-xs font-medium mb-6 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Bridging the gap between financial literacy & confidence</span>
          </div>

          {/* Hero Title */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
            Turn Scattered Investments Into{' '}
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              Confident Wealth Intelligence
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-5 text-sm sm:text-lg text-slate-400 max-w-xl font-normal leading-relaxed">
            Stop chasing social media hype and guessing risk. Log in or create an account to access risk-profile alignment, goal math, spend diagnostics, and live plain-language AI insights.
          </p>

          {/* Trust Highlights */}
          <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Personalized Risk Quiz for Every User</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Isolated Portfolios & Goal Memory</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Real-Time Indian Market Data</span>
            </div>
          </div>
        </div>

        {/* Right: Email Login / Sign Up Card */}
        <div className="w-full max-w-md">
          {/* Active Session Notice */}
          {user && (
            <div className="mb-4 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs">
              <div className="truncate pr-2">
                <span className="text-slate-400">Currently logged in as:</span>
                <p className="font-bold text-white truncate">{user.displayName || user.email}</p>
                <span className="text-[10px] text-emerald-400 font-mono">
                  Profile: {mongoUser?.riskProfile ? mongoUser.riskProfile : 'Quiz Pending'}
                </span>
              </div>
              <button
                onClick={handleSignOut}
                className="px-2.5 py-1 rounded-lg bg-slate-800 text-rose-300 hover:bg-slate-700 text-[11px] font-semibold shrink-0"
              >
                Log Out
              </button>
            </div>
          )}

          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-2xl relative">
            {/* Authenticated Account Confirmation Screen */}
            {user ? (
              <div className="text-center py-3 animate-in fade-in zoom-in-95 duration-300">
                <div className="relative inline-block mb-4">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || user.email}
                      className="w-20 h-20 rounded-full mx-auto object-cover border-2 border-emerald-400 p-0.5 shadow-xl shadow-emerald-500/20"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-400 p-[2px] mx-auto shadow-xl shadow-emerald-500/20">
                      <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center text-2xl font-extrabold text-emerald-400">
                        {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                      </div>
                    </div>
                  )}
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center border-2 border-[#0B0F19]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-2">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Account Selected</span>
                </div>

                <h3 className="text-xl font-extrabold text-white tracking-tight">
                  {user.displayName || user.email?.split('@')[0]}
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5 mb-6">
                  {user.email}
                </p>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => routeUserAfterAuth({ profile: mongoUser })}
                    className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                  >
                    <span>
                      Continue as {(user.displayName || user.email?.split('@')[0]).split(' ')[0]}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-white font-medium text-xs border border-slate-800 transition-colors flex items-center justify-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Switch or Sign In with Another Account</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Mode Switcher Tabs */}
                <div className="flex items-center bg-slate-900/80 p-1 rounded-2xl border border-slate-800 mb-6">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signin');
                      setLocalError('');
                      clearError();
                    }}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      authMode === 'signin'
                        ? 'bg-emerald-500 text-slate-950 shadow-md'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Sign In</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signup');
                      setLocalError('');
                      clearError();
                    }}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      authMode === 'signup'
                        ? 'bg-emerald-500 text-slate-950 shadow-md'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Create Account</span>
                  </button>
                </div>

                {/* Error Message */}
                {(localError || authError) && (
                  <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2 text-left">
                    <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <span>{localError || authError}</span>
                  </div>
                )}

            {/* Email / Password Form */}
            <form onSubmit={handleEmailAuth} className="space-y-3.5">
              {authMode === 'signup' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Chirag Sharma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
              >
                {submitting ? (
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>{authMode === 'signup' ? 'Create Account & Start Quiz' : 'Sign In with Email'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-800" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase">
                <span className="bg-slate-900 px-2 text-slate-500 font-semibold">Or continue with</span>
              </div>
            </div>

            {/* Google OAuth & 1-Click Demo */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2.5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-900 text-slate-200 text-xs font-semibold border border-slate-800 transition-colors disabled:opacity-50"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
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
                <span>Continue with Google</span>
              </button>

              <button
                type="button"
                onClick={handleDemoSignIn}
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 text-emerald-400 text-xs font-semibold border border-emerald-500/20 transition-colors"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span>Explore in 1-Click Demo Mode</span>
              </button>
            </div>
          </>
          )}
        </div>
      </div>
    </main>

      {/* Features Grid */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full text-left">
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
      </section>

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
