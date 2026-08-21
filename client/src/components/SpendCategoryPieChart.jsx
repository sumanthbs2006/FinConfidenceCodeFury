import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { PieChart as PieIcon, CreditCard } from 'lucide-react';

const formatINR = (val) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val || 0);
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="p-3 rounded-xl bg-slate-900/95 border border-slate-800 shadow-2xl backdrop-blur-md text-xs">
        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: data.color }} />
          <span className="font-semibold text-white">{data.label || data.category}</span>
        </div>
        <div className="space-y-1 font-mono text-slate-300">
          <p className="flex justify-between gap-4">
            <span className="text-slate-400">Total Spend:</span>
            <span className="font-bold text-white">{formatINR(data.totalAmount)}</span>
          </p>
          <p className="flex justify-between gap-4">
            <span className="text-slate-400">Share of Outflows:</span>
            <span className="font-bold text-rose-400">{data.percentage}%</span>
          </p>
          <p className="flex justify-between gap-4">
            <span className="text-slate-400">Transactions:</span>
            <span>{data.transactionCount}</span>
          </p>
        </div>
      </div>
    );
  }
  return null;
};

export const SpendCategoryPieChart = ({ data = [], totalSpend = 0 }) => {
  if (!data || data.length === 0) {
    return (
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col items-center justify-center min-h-[340px] text-center text-slate-500">
        <PieIcon className="w-10 h-10 mb-2 opacity-30 text-rose-400" />
        <p className="text-sm font-medium text-slate-400">No Spend Category Data</p>
        <p className="text-xs text-slate-500 mt-1">Transactions will be categorized by keyword rules here</p>
      </div>
    );
  }

  return (
    <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-rose-400" />
            <span>Monthly Spend Breakdown</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Rule-categorized distributions across living essentials & lifestyle
          </p>
        </div>
        <span className="text-xs text-slate-400 font-mono">
          {data.length} Categories
        </span>
      </div>

      <div className="relative w-full h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={95}
              paddingAngle={3}
              dataKey="totalAmount"
              animationDuration={800}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color || '#F43F5E'} stroke="#0B0F19" strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        {/* Center Label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Total Outflow</span>
          <span className="text-base font-extrabold text-white font-mono tracking-tight">
            {formatINR(totalSpend)}
          </span>
        </div>
      </div>

      {/* Top 6 Categories Legend */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-800/80">
        {data.slice(0, 6).map((item, idx) => (
          <div key={idx} className="flex items-center gap-2 p-1.5 rounded-lg bg-slate-900/50 border border-slate-800/60 text-xs">
            <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
            <div className="truncate flex-1">
              <span className="text-slate-300 font-medium truncate block text-[11px]">{item.category}</span>
              <span className="text-slate-500 font-mono text-[10px]">{item.percentage}% ({formatINR(item.totalAmount)})</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
