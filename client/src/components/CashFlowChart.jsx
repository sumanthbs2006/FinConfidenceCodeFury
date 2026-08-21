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
import { ArrowDownUp, TrendingUp } from 'lucide-react';

const formatINR = (val) => {
  if (Math.abs(val) >= 100000) {
    return `₹${(val / 100000).toFixed(1)}L`;
  }
  if (Math.abs(val) >= 1000) {
    return `₹${(val / 1000).toFixed(0)}k`;
  }
  return `₹${val}`;
};

const CustomCashFlowTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const inflow = payload.find((p) => p.dataKey === 'inflow')?.value || 0;
    const outflow = payload.find((p) => p.dataKey === 'outflow')?.value || 0;
    const net = inflow - outflow;

    return (
      <div className="p-3 rounded-xl bg-slate-900/95 border border-slate-800 shadow-2xl backdrop-blur-md text-xs">
        <p className="font-bold text-white mb-2 pb-1 border-b border-slate-800">{label}</p>
        <div className="space-y-1 font-mono">
          <p className="flex justify-between gap-4 text-emerald-400">
            <span>Inflows (Income):</span>
            <span className="font-bold">
              +{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(inflow)}
            </span>
          </p>
          <p className="flex justify-between gap-4 text-rose-400">
            <span>Outflows (Spend & SIPs):</span>
            <span className="font-bold">
              -{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(outflow)}
            </span>
          </p>
          <p className="flex justify-between gap-4 pt-1 border-t border-slate-800 text-slate-200">
            <span>Net Monthly Surplus:</span>
            <span className={`font-bold ${net >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {net >= 0 ? '+' : ''}
              {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(net)}
            </span>
          </p>
        </div>
      </div>
    );
  }
  return null;
};

export const CashFlowChart = ({ data = [] }) => {
  if (!data || data.length === 0) {
    return (
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col items-center justify-center min-h-[340px] text-center text-slate-500">
        <ArrowDownUp className="w-10 h-10 mb-2 opacity-30 text-emerald-400" />
        <p className="text-sm font-medium text-slate-400">No Cash Flow History</p>
        <p className="text-xs text-slate-500 mt-1">Transactions will plot monthly income vs expenses here</p>
      </div>
    );
  }

  return (
    <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <ArrowDownUp className="w-4 h-4 text-emerald-400" />
            <span>Monthly Cash Flow Velocity</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Historical 6-month tracking of income inflows vs expenses and investment outflows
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
            <Tooltip content={<CustomCashFlowTooltip />} />
            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              wrapperStyle={{ paddingBottom: '10px', fontSize: '11px' }}
            />
            <Bar dataKey="inflow" name="Inflows (Salary/Income)" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Bar dataKey="outflow" name="Outflows (Spend & SIPs)" fill="#F43F5E" radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-slate-800/80 mt-2">
        <span className="flex items-center gap-1.5 text-emerald-400">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Average Monthly Surplus: ~₹36,000</span>
        </span>
        <span className="text-[11px] text-slate-500">6 Months Monitored</span>
      </div>
    </div>
  );
};
