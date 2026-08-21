import React from 'react';
import {
  Target,
  Home,
  GraduationCap,
  ShieldAlert,
  Car,
  Plane,
  Sparkles,
  TrendingUp,
  Calendar,
  Clock,
  Edit2,
  Trash2,
  CheckCircle2,
} from 'lucide-react';

const formatINR = (val) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val || 0);
};

const getCategoryIcon = (category) => {
  switch (category) {
    case 'Home':
      return { icon: Home, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' };
    case 'Retirement':
      return { icon: Sparkles, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' };
    case 'Education':
      return { icon: GraduationCap, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' };
    case 'Emergency':
      return { icon: ShieldAlert, color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/20' };
    case 'Vehicle':
      return { icon: Car, color: 'text-cyan-400', bg: 'bg-cyan-500/10 border-cyan-500/20' };
    case 'Vacation':
      return { icon: Plane, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' };
    default:
      return { icon: Target, color: 'text-teal-400', bg: 'bg-teal-500/10 border-teal-500/20' };
  }
};

export const GoalCard = ({ goal, onEdit, onDelete }) => {
  const catConfig = getCategoryIcon(goal.category);
  const Icon = catConfig.icon;

  const targetDateObj = new Date(goal.targetDate);
  const formattedDate = targetDateObj.toLocaleDateString(undefined, {
    month: 'short',
    year: 'numeric',
  });

  const progressPercent = Math.min(
    100,
    goal.targetAmount > 0
      ? Math.round(((goal.currentAllocated || 0) / goal.targetAmount) * 100)
      : 0
  );

  return (
    <div className="glass-panel glass-panel-hover p-6 rounded-2xl border border-slate-800 flex flex-col justify-between relative overflow-hidden group">
      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${catConfig.bg} ${catConfig.color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                {goal.category}
              </span>
              <h3 className="text-base font-bold text-white tracking-tight group-hover:text-emerald-300 transition-colors">
                {goal.name}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onEdit(goal)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Edit Goal"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onDelete(goal.id || goal._id)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              title="Delete Goal"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Target Amount & Countdown */}
        <div className="grid grid-cols-2 gap-2 mb-4 text-xs">
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <span className="text-slate-500 block text-[10px] uppercase font-medium">Target Corpus</span>
            <span className="font-extrabold text-white text-sm font-mono mt-0.5 block">
              {formatINR(goal.targetAmount)}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <span className="text-slate-500 block text-[10px] uppercase font-medium">Timeline</span>
            <span className="font-semibold text-slate-200 text-xs flex items-center gap-1 mt-1">
              <Calendar className="w-3 h-3 text-emerald-400 shrink-0" />
              <span>{formattedDate} ({goal.yearsRemaining}y)</span>
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-400">
              Allocated: <strong className="text-slate-200 font-mono">{formatINR(goal.currentAllocated || 0)}</strong>
            </span>
            <span className="font-mono text-emerald-400 font-bold">{progressPercent}%</span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Required Monthly SIP Highlight */}
      <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3 bg-slate-900/40 -mx-6 -mb-6 p-4 px-6 rounded-b-2xl">
        <div>
          <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400 block">
            Required Monthly SIP
          </span>
          <span className="text-base font-extrabold text-emerald-400 font-mono">
            {formatINR(goal.requiredMonthlySip)}
            <span className="text-xs font-normal text-slate-400">/mo</span>
          </span>
        </div>

        <div className="text-right">
          <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500 block">
            Compounding CAGR
          </span>
          <span className="text-xs font-bold text-slate-300 font-mono">
            {Math.round((goal.assumedAnnualReturn || 0.10) * 100)}% p.a.
          </span>
        </div>
      </div>
    </div>
  );
};
