import React, { useState, useEffect } from 'react';
import { apiClient } from '../lib/apiClient';
import {
  X,
  Link2,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  Zap,
  Key,
  Layers,
  ArrowRight,
} from 'lucide-react';

export const BrokerConnectModal = ({ isOpen, onClose, onSuccess }) => {
  const [brokers, setBrokers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBroker, setSelectedBroker] = useState(null);
  const [connectMode, setConnectMode] = useState('instant'); // 'instant' | 'custom_api'
  const [apiKey, setApiKey] = useState('');
  const [apiSecret, setApiSecret] = useState('');
  const [clientId, setClientId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const fetchStatus = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/broker/status');
      if (res?.brokers) {
        setBrokers(res.brokers);
      }
    } catch (err) {
      console.error('Failed to load broker status:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchStatus();
      setError('');
      setSuccessMessage('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSelectBroker = (broker) => {
    setSelectedBroker(broker);
    setApiKey('');
    setApiSecret('');
    setClientId('');
    setError('');
    setSuccessMessage('');
  };

  const handleConnect = async (e) => {
    e?.preventDefault();
    if (!selectedBroker) return;

    setSubmitting(true);
    setError('');
    setSuccessMessage('');

    try {
      const payload = {
        brokerId: selectedBroker.id,
        mode: connectMode,
        apiKey: connectMode === 'custom_api' ? apiKey : undefined,
        apiSecret: connectMode === 'custom_api' ? apiSecret : undefined,
        clientId: connectMode === 'custom_api' ? clientId : undefined,
      };

      const res = await apiClient.post('/broker/connect', payload);
      setSuccessMessage(res.message || 'Connected successfully!');
      await fetchStatus();
      if (onSuccess) {
        onSuccess();
      }
      setTimeout(() => {
        setSelectedBroker(null);
      }, 1500);
    } catch (err) {
      console.error('Broker connection error:', err);
      setError(err.message || 'Failed to connect to broker.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDisconnect = async (brokerId) => {
    if (!window.confirm('Disconnect this demat integration and remove its synced holdings?')) {
      return;
    }
    try {
      setSubmitting(true);
      await apiClient.delete(`/broker/disconnect/${brokerId}`);
      await fetchStatus();
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      console.error('Failed to disconnect broker:', err);
      setError(err.message || 'Failed to disconnect broker.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="glass-panel w-full max-w-2xl rounded-3xl border border-slate-800 p-6 sm:p-8 shadow-2xl relative flex flex-col max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Link2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <span>Link Demat & Broker Accounts</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Live Sync
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Directly fetch your stock holdings, mutual fund SIPs, and live market values from Indian brokers
            </p>
          </div>
        </div>

        {/* Selected Broker Connection View */}
        {selectedBroker ? (
          <div className="space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{selectedBroker.icon}</span>
                <div>
                  <h3 className="text-base font-bold text-white">{selectedBroker.name}</h3>
                  <p className="text-xs text-slate-400">{selectedBroker.tagline}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBroker(null)}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold"
              >
                Change Broker
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-3 p-1.5 rounded-2xl bg-slate-950 border border-slate-800">
              <button
                type="button"
                onClick={() => setConnectMode('instant')}
                className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                  connectMode === 'instant'
                    ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>1-Click Instant Demat Link</span>
              </button>

              <button
                type="button"
                onClick={() => setConnectMode('custom_api')}
                className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                  connectMode === 'custom_api'
                    ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Key className="w-4 h-4" />
                <span>Custom API Key / Secret</span>
              </button>
            </div>

            {connectMode === 'instant' ? (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-200 space-y-2">
                <div className="flex items-center gap-2 font-bold text-emerald-300">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Secure 256-Bit Read-Only Demat Bridge</span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-300">
                  FinConfidence uses read-only OAuth credentials and RBI Account Aggregator protocol to retrieve your portfolio positions and NAV prices without any trade execution permissions.
                </p>
              </div>
            ) : (
              <form onSubmit={handleConnect} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Client ID / Demat UCC ID
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ZK12984, GW8829"
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    API Key (Kite Connect / SmartAPI)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter API key"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs font-mono bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    API Secret
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Enter API secret"
                    value={apiSecret}
                    onChange={(e) => setApiSecret(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs font-mono bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </form>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            {successMessage && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{successMessage}</span>
              </div>
            )}

            <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedBroker(null)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
              >
                Back
              </button>

              <button
                type="button"
                onClick={handleConnect}
                disabled={submitting}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    <span>Syncing Demat Portfolio...</span>
                  </>
                ) : (
                  <>
                    <span>Connect & Sync {selectedBroker.name}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* Broker Grid View */
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {brokers.map((broker) => (
                <div
                  key={broker.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                    broker.isConnected
                      ? 'bg-slate-900/90 border-emerald-500/40 shadow-lg shadow-emerald-500/5'
                      : 'bg-slate-900/50 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl w-10 h-10 rounded-xl bg-slate-800/80 flex items-center justify-center shrink-0 border border-slate-700">
                        {broker.icon}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                          <span>{broker.name}</span>
                          {broker.isConnected && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          )}
                        </h4>
                        <p className="text-[11px] text-slate-400 line-clamp-1">{broker.tagline}</p>
                      </div>
                    </div>
                  </div>

                  {broker.isConnected ? (
                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                      <div>
                        <span className="text-emerald-400 font-semibold">
                          {broker.holdingsCount} Demat Assets
                        </span>
                        <p className="text-[10px] text-slate-500">
                          ₹{broker.totalSyncedValue.toLocaleString('en-IN')} Synced
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDisconnect(broker.id)}
                        className="text-[11px] text-red-400 hover:text-red-300 font-medium px-2 py-1 rounded-lg hover:bg-red-500/10 transition-colors"
                      >
                        Disconnect
                      </button>
                    </div>
                  ) : (
                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                      <span className="text-[10px] text-slate-500">{broker.authType}</span>
                      <button
                        type="button"
                        onClick={() => handleSelectBroker(broker)}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500 hover:text-slate-950 text-emerald-400 font-bold text-xs border border-emerald-500/30 transition-all flex items-center gap-1.5"
                      >
                        <span>Connect</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Privacy & Regulatory Assurance */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 flex items-center gap-3 text-xs text-slate-400">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              <p className="text-[11px] leading-relaxed">
                SEBI registered data protocols. Your broker credentials and portfolio holdings are encrypted with AES-256 and never shared with third parties.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
