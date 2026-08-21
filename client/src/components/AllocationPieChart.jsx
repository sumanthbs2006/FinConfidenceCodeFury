import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { PieChart as PieIcon, Layers, Sparkles, PlusCircle } from 'lucide-react';

const formatINR = (val) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val || 0);
};

// Benchmark target distribution when user hasn't added data yet
const DEFAULT_PREVIEW_ALLOCATION = [
  { type: 'equity_mf', label: 'Equity Mutual Funds', value: 450000, percentage: 45.0, color: '#10B981', isPreview: true },
  { type: 'stock', label: 'Direct Equities', value: 250000, percentage: 25.0, color: '#06B6D4', isPreview: true },
  { type: 'debt_mf', label: 'Debt & Fixed Income', value: 200000, percentage: 20.0, color: '#3B82F6', isPreview: true },
  { type: 'gold', label: 'Gold & Commodities', value: 100000, percentage: 10.0, color: '#F59E0B', isPreview: true },
];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="p-3 rounded-xl bg-slate-900/95 border border-slate-800 shadow-2xl backdrop-blur-md text-xs">
        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: data.color }} />
          <span className="font-semibold text-white">{data.label || data.name || data.type}</span>
          {data.isPreview && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Benchmark
            </span>
          )}
        </div>
        <div className="space-y-1 text-slate-300 font-mono">
          <p className="flex justify-between gap-4">
            <span className="text-slate-400">Target Value:</span>
            <span className="font-bold text-white">{formatINR(data.value)}</span>
          </p>
          <p className="flex justify-between gap-4">
            <span className="text-slate-400">Target Share:</span>
            <span className="font-bold text-emerald-400">{data.percentage}%</span>
          </p>
        </div>
      </div>
    );
  }
  return null;
};

export const AllocationPieChart = ({ data = [], totalNetWorth = 0 }) => {
  const isUsingPreview = !data || data.length === 0;
  const chartData = isUsingPreview ? DEFAULT_PREVIEW_ALLOCATION : data;
  const displayTotal = isUsingPreview ? 1000000 : totalNetWorth;

  return (
    <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            <span>Asset Allocation Mix</span>
            {isUsingPreview && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Sparkles className="w-3 h-3" />
                Target Model
              </span>
            )}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {isUsingPreview
              ? 'Balanced Indian wealth distribution guideline (Equity 70% • Debt 20% • Gold 10%)'
              : 'Distribution across mutual funds, direct equities, debt & commodities'}
          </p>
        </div>
        <span className="text-xs text-slate-400 font-mono">
          {chartData.length} Asset Classes
        </span>
      </div>

      <div className="relative w-full h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={95}
              paddingAngle={3}
              dataKey="value"
              animationDuration={800}
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color || '#10B981'}
                  stroke="#0B0F19"
                  strokeWidth={2}
                  opacity={isUsingPreview ? 0.85 : 1}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        {/* Center Label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
            {isUsingPreview ? 'Target Model' : 'Net Worth'}
          </span>
          <span className="text-base font-extrabold text-white tracking-tight font-mono">
            {formatINR(displayTotal)}
          </span>
        </div>
      </div>

      {/* Legend Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-4 border-t border-slate-800/80">
        {chartData.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2 p-2 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs"
          >
            <div
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <div className="truncate flex-1">
              <span className="text-slate-200 font-medium truncate block text-[11px]">
                {item.label}
              </span>
              <span className="text-slate-400 font-mono text-[10px]">
                {item.percentage}% ({formatINR(item.value)})
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
