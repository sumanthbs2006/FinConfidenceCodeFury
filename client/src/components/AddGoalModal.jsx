import React, { useState, useEffect } from 'react';
import { apiClient } from '../lib/apiClient';
import {
  Target,
  X,
  Calendar,
  Sparkles,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
} from 'lucide-react';

const CATEGORIES = [
  'Wealth',
  'Home',
  'Retirement',
  'Emergency',
  'Education',
  'Vehicle',
  'Vacation',
  'Other',
];

const formatINR = (val) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val || 0);
};

export const AddGoalModal = ({ isOpen, onClose, onSuccess, initialGoal = null }) => {
  const isEditing = Boolean(initialGoal);

  // Default target date: 5 years from now
  const getDefaultTargetDate = () => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 5);
    return d.toISOString().split('T')[0];
  };

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Wealth');
  const [targetAmount, setTargetAmount] = useState(1000000);
  const [targetDate, setTargetDate] = useState(getDefaultTargetDate());
  const [currentAllocated, setCurrentAllocated] = useState(0);

  const [previewMath, setPreviewMath] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Reset or populate initial values
  useEffect(() => {
    if (initialGoal) {
      setName(initialGoal.name || '');
      setCategory(initialGoal.category || 'Wealth');
      setTargetAmount(initialGoal.targetAmount || 1000000);
      setTargetDate(
        initialGoal.targetDate
          ? new Date(initialGoal.targetDate).toISOString().split('T')[0]
          : getDefaultTargetDate()
      );
      setCurrentAllocated(initialGoal.currentAllocated || 0);
    } else {
      setName('');
      setCategory('Wealth');
      setTargetAmount(1000000);
      setTargetDate(getDefaultTargetDate());
      setCurrentAllocated(0);
    }
    setError('');
  }, [initialGoal, isOpen]);

  // Live Math Preview on input change
  useEffect(() => {
    if (!isOpen) return;

    const fetchPreview = async () => {
      if (targetAmount > 0 && targetDate) {
        try {
          const res = await apiClient.post('/goals/preview-math', {
            name: name || 'Preview',
            category,
            targetAmount: Number(targetAmount),
            targetDate,
            currentAllocated: Number(currentAllocated) || 0,
          });
          if (res?.success) {
            setPreviewMath(res);
          }
        } catch (e) {
          // ignore preview error silently
        }
      }
    };

    const timer = setTimeout(fetchPreview, 250);
    return () => clearTimeout(timer);
  }, [targetAmount, targetDate, currentAllocated, category, isOpen]);

  if (!isOpen) return null;

  const setQuickYear = (years) => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + years);
    setTargetDate(d.toISOString().split('T')[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a goal name.');
      return;
    }
    if (Number(targetAmount) < 1000) {
      setError('Target amount must be at least ₹1,000.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const payload = {
        name: name.trim(),
        category,
        targetAmount: Number(targetAmount),
        targetDate,
        currentAllocated: Number(currentAllocated) || 0,
      };

      let response;
      if (isEditing) {
        response = await apiClient.put(`/goals/${initialGoal.id || initialGoal._id}`, payload);
      } else {
        response = await apiClient.post('/goals', payload);
      }

      if (onSuccess) {
        onSuccess(response.goal);
      }
      onClose();
    } catch (err) {
      console.error('Goal save error:', err);
      setError(err.message || 'Failed to save goal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="glass-panel w-full max-w-xl rounded-3xl border border-slate-800 p-6 sm:p-8 shadow-2xl relative flex flex-col max-h-[90vh] overflow-y-auto">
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
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">
              {isEditing ? 'Edit Financial Goal' : 'Create Financial Goal'}
            </h2>
            <p className="text-xs text-slate-400">
              Calculate required monthly SIP calibrated to your risk profile
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Goal Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Goal Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Home Downpayment, Child Higher Education"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 text-xs bg-slate-900/80 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          {/* Category & Target Amount Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 text-xs bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="bg-slate-900">
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Target Amount (₹) *
              </label>
              <input
                type="number"
                min="1000"
                step="5000"
                required
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="w-full px-4 py-2.5 text-xs font-mono bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
              />
            </div>
          </div>

          {/* Target Date & Quick Pills */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Target Completion Date *
              </label>
              <div className="flex items-center gap-1">
                {[1, 3, 5, 10].map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setQuickYear(yr)}
                    className="px-2 py-0.5 rounded text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                  >
                    +{yr}y
                  </button>
                ))}
              </div>
            </div>
            <input
              type="date"
              required
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full px-4 py-2.5 text-xs font-mono bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          {/* Existing Allocated Amount */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Already Saved / Initial Capital Earmarked (₹)
            </label>
            <input
              type="number"
              min="0"
              step="5000"
              value={currentAllocated}
              onChange={(e) => setCurrentAllocated(e.target.value)}
              className="w-full px-4 py-2.5 text-xs font-mono bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
              placeholder="0"
            />
          </div>

          {/* Live Mathematical Projection Box */}
          {previewMath && (
            <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-emerald-950/30 border border-emerald-500/30 text-xs">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
                <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Calculated Trajectory Math</span>
                </span>
                <span className="text-[11px] font-mono text-emerald-400">
                  {previewMath.riskProfile} Profile ({Math.round((previewMath.assumedAnnualReturn || 0.10) * 100)}% CAGR)
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase">Required SIP</span>
                  <span className="text-base font-extrabold text-emerald-400">
                    {formatINR(previewMath.requiredMonthlySip)}
                    <span className="text-xs font-normal text-slate-400">/mo</span>
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 block text-[10px] uppercase">Timeline</span>
                  <span className="text-xs font-bold text-white mt-1 block">
                    {previewMath.monthsRemaining} months ({previewMath.yearsRemaining}y)
                  </span>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <span className="text-slate-500 block text-[10px] uppercase">Compound Gain</span>
                  <span className="text-xs font-bold text-teal-300 mt-1 block">
                    +{formatINR(previewMath.projectedWealthGain)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Error Notice */}
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Modal Actions */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>Saving Goal...</span>
                </>
              ) : (
                <>
                  <span>{isEditing ? 'Update Goal' : 'Create Goal'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
