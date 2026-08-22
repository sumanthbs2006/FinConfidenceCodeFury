import React, { useState, useEffect } from 'react';
import { apiClient } from '../lib/apiClient';
import {
  Sparkles,
  RefreshCw,
  MessageSquare,
  TrendingUp,
  ShieldCheck,
  Target,
  Bot,
  AlertCircle,
} from 'lucide-react';

export const InsightsCard = ({ onOpenChat }) => {
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchLatestInsight = async () => {
    try {
      setInitialLoading(true);
      const res = await apiClient.get('/insights/latest');
      if (res?.hasInsight && res?.data) {
        setInsight(res.data);
      }
    } catch (e) {
      console.warn('No cached insights found:', e.message);
    } finally {
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    fetchLatestInsight();
  }, []);

  const handleGenerate = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await apiClient.post('/insights/generate', {});
      if (res?.data) {
        setInsight(res.data);
      }
    } catch (err) {
      console.error('Failed to generate insights:', err);
      setError(err.message || 'Failed to generate AI insights.');
    } finally {
      setLoading(false);
    }
  };

  // Helper to format markdown headers and lists cleanly
  const renderFormattedContent = (content) => {
    if (!content) return null;

    const lines = content.split('\n');
    return (
      <div className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
        {lines.map((line, idx) => {
          const trimmed = line.trim();
          if (trimmed.startsWith('### ')) {
            return (
              <h4 key={idx} className="text-sm sm:text-base font-bold text-white mt-3 mb-1 font-sans flex items-center gap-1.5">
                {trimmed.replace('### ', '')}
              </h4>
            );
          }
          if (trimmed.startsWith('---')) {
            return <hr key={idx} className="border-slate-800 my-2" />;
          }
          if (trimmed.startsWith('- ')) {
            return (
              <div key={idx} className="flex items-start gap-2 pl-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                <span>{renderBoldSpans(trimmed.replace('- ', ''))}</span>
              </div>
            );
          }
          if (trimmed.match(/^\d+\.\s/)) {
            const num = trimmed.match(/^\d+/)[0];
            const text = trimmed.replace(/^\d+\.\s/, '');
            return (
              <div key={idx} className="flex items-start gap-2 pl-1">
                <span className="font-bold text-emerald-400 shrink-0">{num}.</span>
                <span>{renderBoldSpans(text)}</span>
              </div>
            );
          }
          if (trimmed === '') {
            return null;
          }
          return <p key={idx}>{renderBoldSpans(trimmed)}</p>;
        })}
      </div>
    );
  };

  const renderBoldSpans = (text) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-bold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return (
    <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 relative overflow-hidden mb-8 shadow-2xl">
      {/* Background Ambient Glow */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500/20 via-teal-500/10 to-transparent border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-md shadow-emerald-500/10">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-white">
                Gemini AI Wealth Intelligence
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                Grounded Analysis
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Plain-language insights analyzing portfolio mix, spend leakage, and goal feasibility
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {onOpenChat && (
            <button
              onClick={onOpenChat}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-medium text-xs border border-slate-700 transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
              <span>Ask AI Assistant</span>
            </button>
          )}

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Analyzing Data...' : insight ? 'Refresh Analysis' : 'Generate AI Insights'}</span>
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="mt-6">
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-10 h-10 border-2 border-emerald-500/20 border-t-emerald-400 rounded-full animate-spin" />
            <p className="text-xs font-semibold text-slate-300 animate-pulse">
              Synthesizing asset allocations, spend velocity, and goal mathematics...
            </p>
          </div>
        ) : error ? (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        ) : insight ? (
          <div className="bg-slate-900/50 p-5 rounded-2xl border border-slate-800/80">
            {renderFormattedContent(insight.text)}

            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 font-sans">
              <span>Source: <strong className="text-emerald-400 font-semibold">{insight.source?.startsWith('gemini') ? `Google Gemini AI ${insight.source.includes('(') ? insight.source.substring(insight.source.indexOf('(')) : ''}` : 'Heuristic Wealth Engine'}</strong></span>
              <span className="font-mono">Generated: {new Date(insight.generatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center text-slate-500">
            <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-30 text-emerald-400" />
            <p className="text-xs text-slate-400">Click "Generate AI Insights" to produce a full personalized analysis</p>
          </div>
        )}
      </div>
    </div>
  );
};
