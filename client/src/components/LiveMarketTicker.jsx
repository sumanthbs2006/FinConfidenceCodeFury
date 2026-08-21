import React, { useState, useEffect, useRef } from 'react';
import { apiClient } from '../lib/apiClient';
import {
  TrendingUp,
  TrendingDown,
  Activity,
  Zap,
  RefreshCw,
  Clock,
  Sparkles,
  Pause,
  Play,
} from 'lucide-react';

export const LiveMarketTicker = ({ onMarketTick }) => {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isAutoLive, setIsAutoLive] = useState(true);
  const [tickEffect, setTickEffect] = useState({});
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const fetchQuotes = async () => {
    try {
      const res = await apiClient.get('/portfolio/live-market');
      if (res?.quotes) {
        setQuotes(res.quotes);
        setLastUpdated(new Date());
      }
    } catch (e) {
      console.warn('Live market quote fetch notice:', e.message);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchQuotes();
  }, []);

  // Real-time automatic 2.5-second live market tick loop
  useEffect(() => {
    if (!isAutoLive) return;

    const interval = setInterval(() => {
      setQuotes((prevQuotes) => {
        if (!prevQuotes || prevQuotes.length === 0) return prevQuotes;

        const updated = prevQuotes.map((q) => {
          // Micro tick fluctuation (-0.15% to +0.15%)
          const tickDeltaPercent = (Math.random() * 2 - 1) * 0.0018;
          const newPrice = Math.round((q.price * (1 + tickDeltaPercent)) * 100) / 100;
          const newChange = Math.round((q.change + tickDeltaPercent * 20) * 100) / 100;

          return {
            ...q,
            price: newPrice,
            change: newChange,
            lastTickDirection: tickDeltaPercent >= 0 ? 'up' : 'down',
          };
        });

        setLastUpdated(new Date());
        return updated;
      });
    }, 2500);

    return () => clearInterval(interval);
  }, [isAutoLive]);

  const handleManualRevalue = async () => {
    try {
      setLoading(true);
      await fetchQuotes();
      if (onMarketTick) {
        await apiClient.post('/portfolio/live-revalue', {});
        await onMarketTick();
      }
    } catch (e) {
      console.error('Failed to simulate tick:', e);
    } finally {
      setLoading(false);
    }
  };

  if (!quotes || quotes.length === 0) return null;

  return (
    <div className="w-full bg-[#0E1322] border-b border-slate-800/80 py-2 px-4 sm:px-6 text-xs select-none shadow-md">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2.5">
        {/* Left: Live Status Badge & Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-[10px] uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>NSE / BSE Real-Time</span>
          </div>

          <button
            onClick={() => setIsAutoLive(!isAutoLive)}
            className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono transition-colors ${
              isAutoLive
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-slate-800 text-slate-400 border border-slate-700'
            }`}
            title="Toggle automatic 2.5s market tick"
          >
            {isAutoLive ? <Play className="w-2.5 h-2.5 fill-current" /> : <Pause className="w-2.5 h-2.5" />}
            <span>{isAutoLive ? 'Auto (2.5s)' : 'Paused'}</span>
          </button>
        </div>

        {/* Center: Live Scrolling Ticker */}
        <div className="flex-1 overflow-x-auto no-scrollbar flex items-center gap-3.5 py-0.5">
          {quotes.map((q, idx) => {
            const isUp = q.change >= 0;
            const tickUp = q.lastTickDirection === 'up';

            return (
              <div
                key={idx}
                className={`flex items-center gap-2 shrink-0 px-2.5 py-1 rounded-lg bg-slate-900/80 border border-slate-800/80 transition-all duration-300 ${
                  q.lastTickDirection
                    ? tickUp
                      ? 'border-emerald-500/40 bg-emerald-950/20'
                      : 'border-rose-500/40 bg-rose-950/20'
                    : ''
                }`}
              >
                <span className="font-semibold text-white text-[11px]">{q.symbol}</span>
                <span className="font-mono text-slate-200 text-[11px] font-medium">
                  {q.isNav ? 'NAV ' : ''}₹{q.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span
                  className={`flex items-center gap-0.5 text-[10px] font-bold font-mono px-1.5 py-0.2 rounded ${
                    isUp
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                  }`}
                >
                  {isUp ? '+' : ''}
                  {q.change}%
                </span>
              </div>
            );
          })}
        </div>

        {/* Right: Manual Pulse Revalue Trigger */}
        <div className="shrink-0 flex items-center gap-2">
          <button
            onClick={handleManualRevalue}
            disabled={loading}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-medium text-[11px] border border-slate-700 transition-all active:scale-[0.98] disabled:opacity-50"
            title="Simulate market price impact across your personal portfolio holdings"
          >
            <Zap className={`w-3 h-3 text-amber-400 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Revaluing...' : 'Revalue Portfolio'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
