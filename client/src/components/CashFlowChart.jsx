import React, { useState } from 'react';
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
import { ArrowDownUp, TrendingUp, Sparkles, Settings2, PlusCircle } from 'lucide-react';
import { EditCashFlowModal } from './EditCashFlowModal';

const formatINR = (val) => {
  if (Math.abs(val) >= 100000) {
    return `₹${(val / 100000).toFixed(1)}L`;
  }
  if (Math.abs(val) >= 1000) {
    return `₹${(val / 1000).toFixed(0)}k`;
  }
  return `₹${val}`;
};

// Benchmark 6-month Cash Flow Projection
const DEFAULT_PREVIEW_CASHFLOW = [
  { month: '2026-03', inflow: 110000, outflow: 72000, isPreview: true },
  { month: '2026-04', inflow: 110000, outflow: 68000, isPreview: true },
  { month: '2026-05', inflow: 110000, outflow: 75000, isPreview: true },
  { month: '2026-06', inflow: 115000, outflow: 70000, isPreview: true },
  { month: '2026-07', inflow: 115000, outflow: 69000, isPreview: true },
  { month: '2026-08', inflow: 120000, outflow: 74000, isPreview: true },
];

const CustomCashFlowTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const inflow = payload.find((p) => p.dataKey === 'inflow')?.value || 0;
    const outflow = payload.find((p) => p.dataKey === 'outflow')?.value || 0;
    const net = inflow - outflow;
    const isPreview = payload[0]?.payload?.isPreview;

    return (
      <div className="p-3 rounded-xl bg-slate-900/95 border border-slate-800 shadow-2xl backdrop-blur-md text-xs">
        <div className="flex items-center justify-between gap-2 mb-2 pb-1 border-b border-slate-800">
          <p className="font-bold text-white">{label}</p>
          {isPreview && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Projected
            </span>
          )}
        </div>
        <div className="space-y-1 font-mono">
          <p className="flex justify-between gap-4 text-emerald-400">
            <span>Inflows (Salary/Income):</span>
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

export const CashFlowChart = ({ data = [], onRefresh }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const isUsingPreview = !data || data.length === 0;
  const chartData = isUsingPreview ? DEFAULT_PREVIEW_CASHFLOW : data;

  const avgSurplus = chartData.length > 0
    ? Math.round(
        chartData.reduce((sum, item) => sum + ((item.inflow || 0) - (item.outflow || 0)), 0) /
          chartData.length
      )
    : 42000;

  return (
    <>
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col justify-between">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <ArrowDownUp className="w-4 h-4 text-emerald-400" />
              <span>Monthly Cash Flow Velocity</span>
              {isUsingPreview && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <Sparkles className="w-3 h-3" />
                  Projected Model
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {isUsingPreview
                ? 'Projected 6-month Indian income surplus model (~35% savings rate)'
                : 'Historical tracking of income inflows vs expenses and investment outflows'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="self-start sm:self-auto flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 text-xs font-semibold transition-all active:scale-[0.98]"
          >
            <Settings2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Set Monthly Cash Flow</span>
          </button>
        </div>

        <div className="w-full h-[240px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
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
              <Bar
                dataKey="inflow"
                name="Inflows (Salary/Income)"
                fill="#10B981"
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
                opacity={isUsingPreview ? 0.85 : 1}
              />
              <Bar
                dataKey="outflow"
                name="Outflows (Spend & SIPs)"
                fill="#F43F5E"
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
                opacity={isUsingPreview ? 0.85 : 1}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-slate-800/80 mt-2">
          <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>
              Average Monthly Surplus:{' '}
              {new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR',
                maximumFractionDigits: 0,
              }).format(avgSurplus)}
            </span>
          </span>
          <span className="text-[11px] text-slate-500 font-mono">6 Months Monitored</span>
        </div>
      </div>

      <EditCashFlowModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          if (onRefresh) onRefresh();
        }}
      />
    </>
  );
};
