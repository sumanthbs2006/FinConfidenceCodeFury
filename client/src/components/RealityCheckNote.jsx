import React from 'react';
import {
  ShieldAlert,
  Scale,
  ArrowRight,
  ArrowLeft,
  Info,
  CheckCircle2,
  TrendingDown,
  Sparkles,
} from 'lucide-react';

export const RealityCheckNote = ({ benchmarkData, onConfirm, onBack, submitting }) => {
  if (!benchmarkData) return null;

  const {
    proposedName,
    category,
    volatility,
    riskLevel,
    riskColor,
    saferAlternativeName,
    saferAlternativeVolatility,
    benchmarkName,
    benchmarkVolatility,
    tip,
  } = benchmarkData;

  const isHighRisk = volatility > 20;

  return (
    <div className="space-y-5 animate-in fade-in zoom-in-95 duration-200">
      {/* Top Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-amber-950/20 border border-amber-500/30 flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
          <Scale className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              Anti-Hype Reality Check
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: `${riskColor}20`, color: riskColor }}>
              {riskLevel}
            </span>
          </div>
          <h3 className="text-sm font-bold text-white mt-0.5">
            Contextual Volatility Comparison for "{proposedName}"
          </h3>
        </div>
      </div>

      {/* Main Comparative Statement */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs sm:text-sm text-slate-200 leading-relaxed">
        You are adding a <strong className="text-white">{category}</strong> holding with estimated historical volatility of{' '}
        <strong className="text-rose-400 font-mono">~{volatility}% p.a.</strong> A comparable safer alternative in this space is{' '}
        <strong className="text-emerald-400">{saferAlternativeName}</strong> with lower historical volatility of{' '}
        <strong className="text-emerald-300 font-mono">~{saferAlternativeVolatility}% p.a.</strong>
      </div>

      {/* Visual Volatility Comparison Bars */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-3">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
          Annualized Volatility Comparison
        </span>

        {/* 1. Proposed Holding Bar */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-semibold text-white truncate max-w-[200px]">{proposedName} ({category})</span>
            <span className="font-mono font-bold text-rose-400">{volatility}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-rose-500 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, (volatility / 35) * 100)}%` }}
            />
          </div>
        </div>

        {/* 2. Safer Alternative Bar */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-slate-300 truncate max-w-[200px]">{saferAlternativeName}</span>
            <span className="font-mono font-bold text-emerald-400">{saferAlternativeVolatility}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, (saferAlternativeVolatility / 35) * 100)}%` }}
            />
          </div>
        </div>

        {/* 3. Benchmark Index Bar */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-slate-400 truncate max-w-[200px]">{benchmarkName}</span>
            <span className="font-mono text-slate-300">{benchmarkVolatility}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-slate-600 rounded-full"
              style={{ width: `${Math.min(100, (benchmarkVolatility / 35) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Educational Tip Box */}
      {tip && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300/90 leading-relaxed flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>{tip}</span>
        </div>
      )}

      {/* Illustrative Disclaimer */}
      <p className="text-[11px] text-slate-500 text-center font-mono">
        * Illustrative sample volatility benchmark data, not live broker market quotes.
      </p>

      {/* Action Buttons */}
      <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          disabled={submitting}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Edit Details</span>
        </button>

        <button
          type="button"
          onClick={onConfirm}
          disabled={submitting}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all disabled:opacity-50"
        >
          {submitting ? (
            <>
              <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
              <span>Adding Holding...</span>
            </>
          ) : (
            <>
              <span>Proceed & Add Anyway</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
