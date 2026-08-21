import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  AlertCircle,
  ShieldAlert,
  ArrowRight,
  X,
  RotateCcw,
  Sparkles,
  TrendingDown,
  Scale,
} from 'lucide-react';

export const RiskMismatchBanner = ({ riskData }) => {
  const navigate = useNavigate();
  const [dismissed, setDismissed] = useState(false);

  if (!riskData || !riskData.mismatch || dismissed) {
    return null;
  }

  const isHighAlert = riskData.severity === 'alert';

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-5 sm:p-6 mb-8 transition-all animate-in fade-in zoom-in-95 duration-200 ${
        isHighAlert
          ? 'bg-gradient-to-r from-red-950/40 via-slate-900 to-amber-950/30 border-red-500/40 shadow-xl shadow-red-500/10'
          : 'bg-gradient-to-r from-amber-950/40 via-slate-900 to-orange-950/30 border-amber-500/40 shadow-xl shadow-amber-500/10'
      }`}
    >
      {/* Background Accent Glow */}
      <div
        className={`absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl pointer-events-none ${
          isHighAlert ? 'bg-red-500/10' : 'bg-amber-500/10'
        }`}
      />

      {/* Dismiss Button */}
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
        title="Dismiss Alert"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex flex-col md:flex-row items-start gap-4 sm:gap-5">
        {/* Warning Icon Badge */}
        <div
          className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${
            isHighAlert
              ? 'bg-red-500/20 border-red-500/40 text-red-400 ring-2 ring-red-500/20'
              : 'bg-amber-500/20 border-amber-500/40 text-amber-400 ring-2 ring-amber-500/20'
          }`}
        >
          {isHighAlert ? <ShieldAlert className="w-6 h-6" /> : <Scale className="w-6 h-6" />}
        </div>

        {/* Content Body */}
        <div className="flex-1 pr-6">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                isHighAlert
                  ? 'bg-red-500/20 text-red-300 border-red-500/40'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              }`}
            >
              {isHighAlert ? 'High Risk Mismatch Detected' : 'Portfolio Allocation Warning'}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Profile: <strong className="text-white">{riskData.statedRisk}</strong> vs Portfolio:{' '}
              <strong className="text-white">{riskData.portfolioRisk}</strong>
            </span>
          </div>

          {/* Dynamic Calculated Message */}
          <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
            {riskData.message}
          </h3>

          {/* Actionable Recommendation */}
          {riskData.recommendation && (
            <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
              <strong className="text-emerald-400">Recommendation:</strong>{' '}
              {riskData.recommendation}
            </p>
          )}

          {/* Quick CTAs */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              onClick={() => navigate('/risk-result')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-950 transition-all shadow-md ${
                isHighAlert
                  ? 'bg-red-400 hover:bg-red-300 shadow-red-500/20'
                  : 'bg-amber-400 hover:bg-amber-300 shadow-amber-500/20'
              }`}
            >
              <span>View Target Asset Allocation</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => navigate('/onboarding')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-emerald-400" />
              <span>Retake Risk Quiz</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
