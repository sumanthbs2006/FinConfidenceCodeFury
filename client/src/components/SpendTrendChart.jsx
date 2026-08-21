import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { TrendingUp, Activity } from 'lucide-react';

const formatINR = (val) => {
  if (Math.abs(val) >= 100000) {
    return `₹${(val / 100000).toFixed(1)}L`;
  }
  if (Math.abs(val) >= 1000) {
    return `₹${(val / 1000).toFixed(0)}k`;
  }
  return `₹${val}`;
};

const CustomTrendTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const total = payload.reduce((sum, p) => sum + (p.value || 0), 0);
    return (
      <div className="p-3 rounded-xl bg-slate-900/95 border border-slate-800 shadow-2xl backdrop-blur-md text-xs">
        <p className="font-bold text-white mb-2 pb-1 border-b border-slate-800">{label}</p>
        <div className="space-y-1 font-mono">
          {payload.map((entry, idx) => (
            <p key={idx} className="flex justify-between gap-4" style={{ color: entry.color }}>
              <span>{entry.name}:</span>
              <span className="font-bold">
                {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(entry.value)}
              </span>
            </p>
          ))}
          <p className="flex justify-between gap-4 pt-1 border-t border-slate-800 text-white font-bold">
            <span>Total Month Spend:</span>
            <span>
              {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(total)}
            </span>
          </p>
        </div>
      </div>
    );
  }
  return null;
};

export const SpendTrendChart = ({ data = [] }) => {
  if (!data || data.length === 0) {
    return (
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col items-center justify-center min-h-[340px] text-center text-slate-500">
        <Activity className="w-10 h-10 mb-2 opacity-30 text-rose-400" />
        <p className="text-sm font-medium text-slate-400">No Monthly Trend Data</p>
      </div>
    );
  }

  return (
    <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>Monthly Category Trends</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Historical breakdown of primary expenditure categories
          </p>
        </div>
      </div>

      <div className="w-full h-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1F293D" vertical={false} />
            <XAxis
              dataKey="month"
              stroke="#64748B"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#1F293D' }}
            />
            <YAxis
              stroke="#64748B"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => formatINR(v)}
            />
            <Tooltip content={<CustomTrendTooltip />} />
            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              wrapperStyle={{ paddingBottom: '10px', fontSize: '11px' }}
            />
            <Bar dataKey="Rent" name="Rent" fill="#6366F1" stackId="spend" />
            <Bar dataKey="Investment SIP" name="SIP" fill="#8B5CF6" stackId="spend" />
            <Bar dataKey="Groceries" name="Groceries" fill="#06B6D4" stackId="spend" />
            <Bar dataKey="Dining" name="Dining" fill="#F59E0B" stackId="spend" />
            <Bar dataKey="Transport" name="Transport" fill="#14B8A6" stackId="spend" />
            <Bar dataKey="Utilities" name="Utilities" fill="#3B82F6" stackId="spend" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-slate-800/80 mt-2">
        <span className="text-slate-400">Fixed essentials vs lifestyle tracking</span>
        <span className="text-[11px] text-slate-500 font-mono">6 Months Analyzed</span>
      </div>
    </div>
  );
};
