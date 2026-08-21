import React, { useState, useEffect } from 'react';
import { apiClient } from '../lib/apiClient';
import {
  Link2,
  RefreshCw,
  PlusCircle,
  CheckCircle2,
  Layers,
  ChevronRight,
} from 'lucide-react';

export const ConnectedBrokersBar = ({ onOpenConnectModal, onHoldingsUpdated }) => {
  const [brokerData, setBrokerData] = useState({ connectedCount: 0, brokers: [] });
  const [syncing, setSyncing] = useState(false);
  const [lastSyncText, setLastSyncText] = useState('Just now');

  const fetchStatus = async () => {
    try {
      const res = await apiClient.get('/broker/status');
      if (res?.brokers) {
        setBrokerData(res);
      }
    } catch (err) {
      console.warn('Failed to load broker status:', err);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleSyncAll = async () => {
    try {
      setSyncing(true);
      await apiClient.post('/broker/sync');
      setLastSyncText('Just now');
      await fetchStatus();
      if (onHoldingsUpdated) {
        onHoldingsUpdated();
      }
    } catch (err) {
      console.error('Failed to sync brokers:', err);
    } finally {
      setSyncing(false);
    }
  };

  const connectedList = brokerData.brokers.filter((b) => b.isConnected);

  return (
    <div className="glass-panel p-4 sm:p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 bg-slate-900/40">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Link2 className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-white uppercase tracking-wider">
            Connected Demat & Brokers:
          </span>
        </div>

        {connectedList.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            {connectedList.map((broker) => (
              <div
                key={broker.id}
                className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-800/90 border border-slate-700 text-xs text-white"
              >
                <span>{broker.icon}</span>
                <span className="font-semibold">{broker.name}</span>
                <span className="text-[10px] text-emerald-400 font-mono">
                  ({broker.holdingsCount} assets)
                </span>
              </div>
            ))}
          </div>
        ) : (
          <span className="text-xs text-slate-400">
            No external brokers linked yet (Zerodha, Groww, Upstox, CDSL)
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {connectedList.length > 0 && (
          <button
            type="button"
            onClick={handleSyncAll}
            disabled={syncing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-semibold border border-slate-700 transition-all disabled:opacity-50"
            title="Refresh latest stock and NAV prices from connected brokers"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin text-emerald-400' : ''}`} />
            <span>{syncing ? 'Syncing...' : 'Sync All'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenConnectModal}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-md shadow-emerald-500/10 active:scale-[0.98] transition-all"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>{connectedList.length > 0 ? 'Link More Demat' : '🔗 Link Zerodha / Groww'}</span>
        </button>
      </div>
    </div>
  );
};
