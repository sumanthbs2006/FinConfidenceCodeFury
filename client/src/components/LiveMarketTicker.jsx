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
} from 'lucide-react';

export const LiveMarketTicker = ({ onMarketTick }) => {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [isSimulating, setIsSimulating] = useState(false);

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

  useEffect(() => {
    fetchQuotes();
    // Refresh quotes periodically every 20 seconds
    const interval = setInterval(fetchQuotes, 20000);
    return () => clearInterval(interval);
  }, []);

  const handleSimulateDayTick = async () => {
    try {
      setIsSimulating(true);
      await fetchQuotes();
      if (onMarketTick) {
        await apiClient.post('/portfolio/live-revalue', {});
        await onMarketTick();
      }
    } catch (e) {
      console.error('Failed to simulate tick:', e);
    } finally {
      setIsSimulating(false);
    }
  };

  if (!quotes || quotes.length === 0) return null;

  return (
    <div className="w-full bg-[#0E1322] border-b border-slate-800/80 py-2 px-4 sm:px-6 text-xs select-none">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2.5">
        {/* Left: Live Market Status Badge */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-[10px] uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            <span>NSE / BSE Live</span>
          </div>
          <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">
            {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>

        {/* Center: Scrolling Ticker List */}
        <div className="flex-1 overflow-x-auto no-scrollbar flex items-center gap-4 py-0.5">
          {quotes.map((q, idx) => {
            const isUp = q.change >= 0;
            return (
              <div
                key={idx}
                className="flex items-center gap-1.5 shrink-0 px-2.5 py-1 rounded-lg bg-slate-900/60 border border-slate-800/60 hover:border-slate-700 transition-colors"
              >
                <span className="font-semibold text-white text-[11px]">{q.symbol}</span>
                <span className="font-mono text-slate-300 text-[11px]">
                  {q.isNav ? 'NAV ' : ''}₹{q.price.toLocaleString('en-IN')}
                </span>
                <span
                  className={`flex items-center text-[10px] font-bold font-mono ${
                    isUp ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {isUp ? '+' : ''}
                  {q.change}%
                </span>
              </div>
            );
          })}
        </div>

        {/* Right: Live Market Simulator Trigger */}
        <div className="shrink-0 flex items-center gap-2">
          <button
            onClick={handleSimulateDayTick}
            disabled={isSimulating}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white font-medium text-[11px] border border-slate-700 transition-all active:scale-[0.98] disabled:opacity-50"
            title="Simulate real-time live trading fluctuations on market quotes and your holdings"
          >
            <Zap className={`w-3 h-3 text-amber-400 ${isSimulating ? 'animate-bounce' : ''}`} />
            <span>{isSimulating ? 'Updating...' : 'Simulate Market Pulse'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
