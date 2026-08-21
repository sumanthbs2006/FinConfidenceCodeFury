import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Search,
  Filter,
  ArrowUpDown,
  Briefcase,
  Layers,
} from 'lucide-react';

const formatINR = (val) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val || 0);
};

const getTypeBadge = (type) => {
  switch (type) {
    case 'equity_mf':
      return { label: 'Equity MF', class: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' };
    case 'stock':
      return { label: 'Stock', class: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' };
    case 'debt_mf':
      return { label: 'Debt MF', class: 'bg-blue-500/10 text-blue-400 border-blue-500/30' };
    case 'gold':
      return { label: 'Gold', class: 'bg-amber-500/10 text-amber-400 border-amber-500/30' };
    case 'sip':
      return { label: 'SIP', class: 'bg-purple-500/10 text-purple-400 border-purple-500/30' };
    default:
      return { label: type || 'Other', class: 'bg-slate-800 text-slate-400 border-slate-700' };
  }
};

export const HoldingsTable = ({ holdings = [] }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('currentValue');
  const [sortOrder, setSortOrder] = useState('desc');

  const filteredAndSortedHoldings = useMemo(() => {
    let list = [...holdings];

    // Filter by type
    if (typeFilter !== 'all') {
      list = list.filter((h) => h.type === typeFilter);
    }

    // Filter by search
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        (h) =>
          h.name.toLowerCase().includes(q) ||
          (h.category && h.category.toLowerCase().includes(q))
      );
    }

    // Sort
    list.sort((a, b) => {
      let valA = a[sortBy];
      let valB = b[sortBy];
      if (typeof valA === 'string') {
        return sortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return sortOrder === 'asc' ? (valA || 0) - (valB || 0) : (valB || 0) - (valA || 0);
    });

    return list;
  }, [holdings, typeFilter, searchTerm, sortBy, sortOrder]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const totalFilteredValue = filteredAndSortedHoldings.reduce((sum, h) => sum + (h.currentValue || 0), 0);
  const totalFilteredInvested = filteredAndSortedHoldings.reduce((sum, h) => sum + (h.investedAmount || 0), 0);
  const totalFilteredPnl = totalFilteredValue - totalFilteredInvested;

  return (
    <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
      {/* Header & Controls */}
      <div className="p-6 border-b border-slate-800/80 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-emerald-400" />
            <span>Investment Holdings Ledger</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Showing {filteredAndSortedHoldings.length} of {holdings.length} holding(s) across your portfolio
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-60">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search holding or sector..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-900/80 border border-slate-800 rounded-xl text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          {/* Type Filter Tabs */}
          <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800 overflow-x-auto text-xs">
            {['all', 'equity_mf', 'stock', 'debt_mf', 'gold'].map((type) => (
              <button
                key={type}
                onClick={() => setTypeFilter(type)}
                className={`px-2.5 py-1 rounded-lg capitalize transition-colors font-medium whitespace-nowrap text-[11px] ${
                  typeFilter === type
                    ? 'bg-emerald-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {type === 'all' ? 'All' : type.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      {filteredAndSortedHoldings.length === 0 ? (
        <div className="p-12 text-center text-slate-500">
          <Layers className="w-8 h-8 mx-auto mb-2 opacity-30 text-emerald-400" />
          <p className="text-sm font-medium text-slate-400">No holdings found matching criteria</p>
          <p className="text-xs text-slate-500 mt-1">Try clearing your search query or switching asset filters</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800/80 text-[10px]">
              <tr>
                <th className="py-3.5 px-4 sm:px-6">Asset Name</th>
                <th className="py-3.5 px-3">Type</th>
                <th className="py-3.5 px-3">Category</th>
                <th
                  onClick={() => handleSort('investedAmount')}
                  className="py-3.5 px-3 cursor-pointer hover:text-white transition-colors"
                >
                  <div className="flex items-center gap-1 justify-end">
                    <span>Invested</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('currentValue')}
                  className="py-3.5 px-3 cursor-pointer hover:text-white transition-colors"
                >
                  <div className="flex items-center gap-1 justify-end">
                    <span>Current Value</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('pnl')}
                  className="py-3.5 px-4 sm:px-6 cursor-pointer hover:text-white transition-colors"
                >
                  <div className="flex items-center gap-1 justify-end">
                    <span>P&L Returns</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredAndSortedHoldings.map((h, idx) => {
                const badge = getTypeBadge(h.type);
                const isPositive = (h.pnl || 0) >= 0;
                return (
                  <tr key={h.id || idx} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4 sm:px-6">
                      <div className="font-semibold text-white truncate max-w-[200px] sm:max-w-[280px]">
                        {h.name}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {h.units} units • Source: <span className="uppercase text-[10px]">{h.source}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-semibold border ${badge.class}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="text-slate-300 text-[11px] bg-slate-800/60 px-2 py-0.5 rounded border border-slate-700/50">
                        {h.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-slate-300">
                      {formatINR(h.investedAmount)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-bold text-white">
                      {formatINR(h.currentValue)}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-right font-mono">
                      <div className={`flex items-center justify-end gap-1 font-bold ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                        <span>{isPositive ? '+' : ''}{formatINR(h.pnl)}</span>
                      </div>
                      <div className={`text-[10px] mt-0.5 font-medium ${isPositive ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {isPositive ? '+' : ''}{(h.pnlPercent || 0).toFixed(2)}%
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Table Footer Totals */}
      {filteredAndSortedHoldings.length > 0 && (
        <div className="p-4 bg-slate-900/90 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
          <div className="text-slate-400">
            Filtered Subtotal: <strong className="text-white">{filteredAndSortedHoldings.length}</strong> items
          </div>
          <div className="flex items-center gap-6">
            <span className="text-slate-400">
              Invested: <strong className="text-slate-200">{formatINR(totalFilteredInvested)}</strong>
            </span>
            <span className="text-slate-400">
              Value: <strong className="text-white">{formatINR(totalFilteredValue)}</strong>
            </span>
            <span className={totalFilteredPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
              Net Gain: <strong>{totalFilteredPnl >= 0 ? '+' : ''}{formatINR(totalFilteredPnl)}</strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
