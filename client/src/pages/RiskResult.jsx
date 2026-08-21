import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../lib/apiClient';
import {
  ShieldCheck,
  TrendingUp,
  ArrowRight,
  PieChart,
  Percent,
  CheckCircle2,
  Sparkles,
  Info,
  RotateCcw,
} from 'lucide-react';

export const RiskResult = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { mongoUser, refreshMongoUser } = useAuth();
  const [result, setResult] = useState(location.state?.result || null);
  const [loading, setLoading] = useState(!result);

  useEffect(() => {
    const loadProfile = async () => {
      if (!result) {
        try {
          const res = await apiClient.get('/auth/me');
          if (res?.user?.riskProfile) {
            // Reconstruct result presentation from user profile
            const profile = res.user.riskProfile;
            let modelAllocation = { equity: 55, debt: 35, gold: 10 };
            let returnRate = 0.10;
            let summary = 'You balance capital growth with downside defense.';

            if (profile === 'Conservative') {
              modelAllocation = { equity: 20, debt: 70, gold: 10 };
              returnRate = 0.07;
              summary = 'You prioritize capital safety and peace of mind over market volatility.';
            } else if (profile === 'Aggressive') {
              modelAllocation = { equity: 80, debt: 15, gold: 5 };
              returnRate = 0.13;
              summary = 'You have a long runway and seek aggressive long-term compounding.';
            }

            setResult({
              riskProfile: profile,
              riskScore: res.user.riskScore || 50,
              summary,
              modelAllocation,
              expectedReturnRate: returnRate,
            });
          } else {
            navigate('/onboarding', { replace: true });
          }
        } catch (e) {
          console.error('Failed to load profile for result page:', e);
          navigate('/onboarding', { replace: true });
        } finally {
          setLoading(false);
        }
      }
    };

    loadProfile();
  }, [result, navigate]);

  const handleContinue = async () => {
    await refreshMongoUser();
    navigate('/dashboard', { replace: true });
  };

  const getProfileTheme = (profile) => {
    switch (profile) {
      case 'Conservative':
        return {
          title: 'Conservative Wealth Builder',
          badgeClass: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
          gradient: 'from-blue-500 via-cyan-400 to-teal-400',
          bgGlow: 'bg-blue-500/10',
          barColor: 'bg-blue-400',
        };
      case 'Aggressive':
        return {
          title: 'Aggressive Capital Compounder',
          badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          gradient: 'from-amber-400 via-orange-400 to-red-400',
          bgGlow: 'bg-amber-500/10',
          barColor: 'bg-amber-400',
        };
      case 'Balanced':
      default:
        return {
          title: 'Balanced Growth Strategist',
          badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
          gradient: 'from-emerald-400 via-teal-400 to-cyan-400',
          bgGlow: 'bg-emerald-500/10',
          barColor: 'bg-emerald-400',
        };
    }
  };

  if (loading || !result) {
    return (
      <div className="min-h-screen bg-[#0B0F19] flex items-center justify-center text-slate-400">
        <div className="w-12 h-12 border-2 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
      </div>
    );
  }

  const theme = getProfileTheme(result.riskProfile);
  const allocation = result.modelAllocation || { equity: 55, debt: 35, gold: 10 };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col justify-between relative overflow-hidden">
      {/* Glow */}
      <div
        className={`absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] ${theme.bgGlow} rounded-full blur-[140px] pointer-events-none -z-10`}
      />

      {/* Top Brand */}
      <header className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-[1px] shadow-md shadow-emerald-500/20">
            <div className="w-full h-full bg-[#0B0F19] rounded-[10px] flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
          </div>
          <span className="font-bold tracking-tight text-white text-base">
            Fin<span className="text-emerald-400">Confidence</span>
          </span>
        </div>
      </header>

      {/* Main Result Card */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-4 flex flex-col justify-center">
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 relative overflow-hidden shadow-2xl">
          {/* Top Badge */}
          <div className="flex items-center justify-between gap-4 mb-4">
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider border ${theme.badgeClass}`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{result.riskProfile} Risk Profile</span>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
              <span>Risk Score:</span>
              <span className="text-white font-bold text-sm bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                {result.riskScore}/100
              </span>
            </div>
          </div>

          {/* Profile Name & Summary */}
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            You are a{' '}
            <span className={`bg-gradient-to-r ${theme.gradient} bg-clip-text text-transparent`}>
              {theme.title}
            </span>
          </h1>

          <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
            {result.summary}
          </p>

          {/* Visual Risk Spectrum Bar */}
          <div className="mt-6 pt-6 border-t border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-medium">
              <span className={result.riskProfile === 'Conservative' ? 'text-blue-400 font-bold' : ''}>
                Conservative (0-33)
              </span>
              <span className={result.riskProfile === 'Balanced' ? 'text-emerald-400 font-bold' : ''}>
                Balanced (34-66)
              </span>
              <span className={result.riskProfile === 'Aggressive' ? 'text-amber-400 font-bold' : ''}>
                Aggressive (67-100)
              </span>
            </div>

            {/* Track */}
            <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden relative">
              <div
                className="h-full bg-gradient-to-r from-blue-500 via-emerald-400 to-amber-500 rounded-full transition-all duration-500"
                style={{ width: '100%' }}
              />
              {/* Pointer */}
              <div
                className="absolute top-0 bottom-0 w-3 bg-white border-2 border-slate-900 rounded-full shadow-lg -translate-x-1/2 transition-all duration-500"
                style={{ left: `${Math.min(Math.max(result.riskScore, 5), 95)}%` }}
              />
            </div>
          </div>

          {/* Recommended Model Asset Allocation */}
          <div className="mt-8">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <PieChart className="w-4 h-4 text-emerald-400" />
                <span>Ideal Target Asset Allocation</span>
              </h3>
              <span className="text-xs text-slate-400">
                Assumed Long-Term CAGR:{' '}
                <strong className="text-emerald-400">
                  {Math.round((result.expectedReturnRate || 0.1) * 100)}% p.a.
                </strong>
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Equity / Stocks</span>
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <p className="text-2xl font-bold text-white mt-1">
                  {allocation.equity}%
                </p>
                <p className="text-[10px] text-slate-500 mt-1">Wealth compounding</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Debt / Fixed Income</span>
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-400" />
                </div>
                <p className="text-2xl font-bold text-white mt-1">
                  {allocation.debt}%
                </p>
                <p className="text-[10px] text-slate-500 mt-1">Capital stability buffer</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Gold / Commodities</span>
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                </div>
                <p className="text-2xl font-bold text-white mt-1">
                  {allocation.gold}%
                </p>
                <p className="text-[10px] text-slate-500 mt-1">Inflation hedge</p>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-800">
            <button
              onClick={() => navigate('/onboarding')}
              className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retake Quiz</span>
            </button>

            <button
              onClick={handleContinue}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-xl shadow-emerald-500/20 active:scale-[0.98] transition-all"
            >
              <span>Explore Wealth Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </main>

      {/* Footer Info */}
      <footer className="w-full max-w-4xl mx-auto px-4 py-4 text-center text-xs text-slate-500">
        Your risk profile will automatically be used to calibrate your portfolio mismatch alerts and goal required SIPs.
      </footer>
    </div>
  );
};
