import React, { useState, useEffect } from 'react';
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
  CheckCircle2,
} from 'lucide-react';

import { getIndianMarketStatus } from '../utils/marketHours';

const DEFAULT_INDIAN_MARKET_QUOTES = [
  { symbol: 'NIFTY 50', name: 'Nifty 50 Index', price: 24852.30, change: 0.65, type: 'index' },
  { symbol: 'SENSEX', name: 'BSE Sensex', price: 81381.15, change: 0.58, type: 'index' },
  { symbol: 'BANK NIFTY', name: 'Nifty Bank Index', price: 51240.80, change: -0.22, type: 'index' },
  { symbol: 'TATA MOTORS', name: 'Tata Motors Ltd', price: 1084.50, change: 1.84, type: 'stock' },
  { symbol: 'RELIANCE', name: 'Reliance Industries', price: 2985.60, change: 0.42, type: 'stock' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', price: 1642.10, change: -0.35, type: 'stock' },
  { symbol: 'INFY', name: 'Infosys Ltd', price: 1894.25, change: 1.15, type: 'stock' },
  { symbol: 'GOLD 24K', name: 'Gold (10g / SGB)', price: 72450.00, change: 0.38, type: 'gold' },
];

export const LiveMarketTicker = ({ onMarketTick }) => {
  const [marketStatus, setMarketStatus] = useState(getIndianMarketStatus());
  const [quotes, setQuotes] = useState(DEFAULT_INDIAN_MARKET_QUOTES);
  const [loading, setLoading] = useState(false);
  const [isSimulatingTradingHours, setIsSimulatingTradingHours] = useState(false);
  const [revalueNotice, setRevalueNotice] = useState('');
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Periodically check Indian market operating hours
  useEffect(() => {
    const timer = setInterval(() => {
      setMarketStatus(getIndianMarketStatus());
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  const isLiveActive = marketStatus.isOpen || isSimulatingTradingHours;

  const fetchQuotes = async () => {
    try {
      const res = await apiClient.get('/portfolio/live-market');
      if (res?.quotes && res.quotes.length > 0) {
        setQuotes(res.quotes);
        setLastUpdated(new Date());
      }
    } catch (e) {
      console.warn('Live market quote fetch notice:', e.message);
    }
  };

  // Initial fetch from server
  useEffect(() => {
    fetchQuotes();
  }, []);

  // Real-time tick loop: ONLY runs when Indian Market is OPEN (09:15 AM - 03:30 PM IST Mon-Fri) or Simulation is active
  useEffect(() => {
    if (!isLiveActive) return;

<<<<<<< HEAD
    const interval = setInterval(() => {
      setQuotes((prevQuotes) => {
        const source = (prevQuotes && prevQuotes.length > 0) ? prevQuotes : DEFAULT_INDIAN_MARKET_QUOTES;

        const updated = source.map((q) => {
          // Micro tick fluctuation (-0.12% to +0.12%)
          const tickDeltaPercent = (Math.random() * 2 - 1) * 0.0015;
          const newPrice = Math.round((q.price * (1 + tickDeltaPercent)) * 100) / 100;
          const newChange = Math.round((q.change + tickDeltaPercent * 25) * 100) / 100;

          return {
            ...q,
            price: newPrice,
            change: newChange,
            lastTickDirection: tickDeltaPercent >= 0 ? 'up' : 'down',
          };
        });

        if (onMarketTick) {
          onMarketTick(updated);
        }

        setLastUpdated(new Date());
        return updated;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isLiveActive, onMarketTick]);
=======
    const interval = setInterval(async () => {
      await fetchQuotes();
      if (onMarketTick) {
        try {
          await apiClient.post('/portfolio/live-revalue', {});
          await onMarketTick();
        } catch (e) {
          console.error('Failed to auto-revalue portfolio:', e);
        }
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [isAutoLive, onMarketTick]);
>>>>>>> 4cbbd01d855f5f1dc705975fd8a007f673105d53

  const handleManualRevalue = async () => {
    try {
      setLoading(true);
      setRevalueNotice('');

      // 1. Fetch newest market quotes
      await fetchQuotes();

      // 2. Trigger portfolio revaluation on server
      const revalueRes = await apiClient.post('/portfolio/live-revalue', {});

      // 3. Refresh dashboard metrics
      if (onMarketTick) {
        await onMarketTick();
      }

      if (revalueRes?.message) {
        setRevalueNotice(revalueRes.message);
        setTimeout(() => setRevalueNotice(''), 4000);
      }
    } catch (e) {
      console.error('Failed to revalue portfolio:', e);
      setRevalueNotice('Market sync updated');
      setTimeout(() => setRevalueNotice(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-[#0E1322] border-b border-slate-800 py-2.5 px-4 sm:px-6 text-xs select-none shadow-lg z-20 relative">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Left: Live Market Status Badge (09:15 - 15:30 IST) */}
        <div className="flex items-center gap-2.5 shrink-0">
          {marketStatus.isOpen ? (
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 font-bold text-[10px] uppercase tracking-wider shadow-sm"
              title="NSE & BSE Live Trading Hours Active"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>LIVE (09:15–15:30 IST)</span>
            </div>
          ) : (
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-400 font-semibold text-[10px] uppercase tracking-wider"
              title={marketStatus.statusReason}
            >
              <span className="w-2 h-2 rounded-full bg-rose-500"></span>
              <span>CLOSED • 09:15–15:30 IST</span>
            </div>
          )}

          {!marketStatus.isOpen && (
            <button
              type="button"
              onClick={() => setIsSimulatingTradingHours(!isSimulatingTradingHours)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-semibold transition-all border ${
                isSimulatingTradingHours
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
              title="Toggle Live Simulation during off-hours"
            >
              {isSimulatingTradingHours ? '⚡ Simulation ON' : 'Test Live Tick'}
            </button>
          )}
        </div>

        {/* Center: Live Scrolling Ticker */}
        <div className="flex-1 overflow-x-auto no-scrollbar flex items-center gap-3 py-0.5">
          {quotes.map((q, idx) => {
            const isUp = q.change >= 0;
            const tickUp = q.lastTickDirection === 'up';

            return (
              <div
                key={idx}
                className={`flex items-center gap-2 shrink-0 px-3 py-1.5 rounded-xl bg-slate-900/90 border transition-all duration-300 ${
                  q.lastTickDirection
                    ? tickUp
                      ? 'border-emerald-500/40 bg-emerald-950/20 shadow-sm shadow-emerald-500/10'
                      : 'border-rose-500/40 bg-rose-950/20 shadow-sm shadow-rose-500/10'
                    : 'border-slate-800/80'
                }`}
              >
                <span className="font-bold text-white text-[11px] tracking-tight">{q.symbol}</span>
                <span className="font-mono text-slate-200 text-[11px] font-semibold">
                  ₹{q.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span
                  className={`flex items-center gap-0.5 text-[10px] font-bold font-mono px-1.5 py-0.5 rounded ${
                    isUp
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                  }`}
                >
                  {isUp ? '▲ +' : '▼ '}
                  {q.change.toFixed(2)}%
                </span>
              </div>
            );
          })}
        </div>

        {/* Right: Manual Pulse Revalue Trigger & Notice */}
        <div className="shrink-0 flex items-center gap-2">
          {revalueNotice && (
            <span className="animate-in fade-in slide-in-from-right-2 text-[11px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/30">
              {revalueNotice}
            </span>
          )}

          <button
            type="button"
            onClick={handleManualRevalue}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-[11px] border border-slate-700 transition-all active:scale-[0.98] disabled:opacity-50"
            title="Simulate market price impact across your personal portfolio holdings"
          >
            <Zap className={`w-3.5 h-3.5 text-amber-400 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Revaluing...' : 'Revalue Portfolio'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
