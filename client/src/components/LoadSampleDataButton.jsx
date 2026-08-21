import React, { useState } from 'react';
import { apiClient } from '../lib/apiClient';
import { Sparkles, RefreshCw } from 'lucide-react';

export const LoadSampleDataButton = ({ onSuccess, className = '' }) => {
  const [loading, setLoading] = useState(false);

  const handleLoadSample = async () => {
    try {
      setLoading(true);
      const response = await apiClient.post('/portfolio/load-sample', {});
      if (onSuccess) {
        onSuccess(response);
      }
    } catch (error) {
      console.error('Failed to load sample data:', error);
      alert(error.message || 'Failed to load sample data.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleLoadSample}
      disabled={loading}
      className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {loading ? (
        <>
          <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
          <span>Loading Realistic Portfolio...</span>
        </>
      ) : (
        <>
          <Sparkles className="w-3.5 h-3.5" />
          <span>Load Realistic Indian Portfolio</span>
        </>
      )}
    </button>
  );
};
