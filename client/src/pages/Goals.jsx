import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { TopNav } from '../components/TopNav';
import { apiClient } from '../lib/apiClient';
import { GoalCard } from '../components/GoalCard';
import { AddGoalModal } from '../components/AddGoalModal';
import {
  Target,
  PlusCircle,
  TrendingUp,
  Sparkles,
  ShieldCheck,
  Calendar,
  Layers,
  CheckCircle2,
  Wallet,
} from 'lucide-react';

const formatINR = (val) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val || 0);
};

export const Goals = () => {
  const { user, mongoUser } = useAuth();
  const [goals, setGoals] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);

  const fetchGoals = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/goals');
      if (res?.goals) {
        setGoals(res.goals);
        setSummary(res.summary);
      }
    } catch (err) {
      console.error('Failed to load goals:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const handleCreateNew = () => {
    setEditingGoal(null);
    setIsModalOpen(true);
  };

  const handleEditGoal = (goal) => {
    setEditingGoal(goal);
    setIsModalOpen(true);
  };

  const handleDeleteGoal = async (goalId) => {
    if (!window.confirm('Are you sure you want to remove this financial goal?')) {
      return;
    }
    try {
      await apiClient.delete(`/goals/${goalId}`);
      await fetchGoals();
    } catch (err) {
      console.error('Failed to delete goal:', err);
      alert('Failed to delete goal.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col selection:bg-emerald-500/30 selection:text-emerald-200">
      <TopNav />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                Goal Trajectory Planning
              </span>
              <span className="text-xs text-slate-600">•</span>
              <span className="text-xs text-slate-400">
                {goals.length} Active {goals.length === 1 ? 'Goal' : 'Goals'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
              Goal-Based Model Portfolios
            </h1>
          </div>

          <button
            onClick={handleCreateNew}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add New Goal</span>
          </button>
        </div>

        {/* 3 Summary Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {/* Total Target Corpus */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-medium uppercase tracking-wider">Total Goal Targets</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Target className="w-4 h-4" />
              </div>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-white font-mono tracking-tight">
                {formatINR(summary?.totalTargetAmount || 0)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Earmarked so far: <span className="text-slate-200 font-semibold">{formatINR(summary?.totalCurrentAllocated || 0)}</span>
              </p>
            </div>
          </div>

          {/* Committed Monthly SIP */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-medium uppercase tracking-wider">Required Monthly SIP</span>
              <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-mono tracking-tight">
                {formatINR(summary?.totalRequiredMonthlySip || 0)}
                <span className="text-xs font-normal text-slate-400">/mo</span>
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Calibrated across all {goals.length} target milestones
              </p>
            </div>
          </div>

          {/* Calibrated Risk Model */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-medium uppercase tracking-wider">Growth Compounding</span>
              <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-white font-mono tracking-tight">
                {Math.round((summary?.assumedAnnualReturn || 0.10) * 100)}%{' '}
                <span className="text-sm font-normal text-slate-400">CAGR</span>
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Derived from your <strong className="text-emerald-400">{summary?.assumedRiskProfile || 'Balanced'}</strong> risk profile
              </p>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {!loading && goals.length === 0 && (
          <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-slate-800 text-center mb-8 relative overflow-hidden">
            <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto mb-4">
              <Target className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              No Financial Goals Created Yet
            </h2>
            <p className="text-sm text-slate-400 max-w-lg mx-auto mt-2 leading-relaxed">
              Define your financial milestones — from buying a house to early retirement or dream vacations. Our goal engine automatically computes your required monthly SIP and compounding trajectories.
            </p>

            <div className="mt-8 flex justify-center">
              <button
                onClick={handleCreateNew}
                className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-xl shadow-emerald-500/20 active:scale-[0.98] transition-all"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create Your First Goal</span>
              </button>
            </div>
          </div>
        )}

        {/* Goals Grid */}
        {goals.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {goals.map((goal) => (
              <GoalCard
                key={goal.id || goal._id}
                goal={goal}
                onEdit={handleEditGoal}
                onDelete={handleDeleteGoal}
              />
            ))}
          </div>
        )}
      </main>

      {/* Add / Edit Goal Modal */}
      <AddGoalModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingGoal(null);
        }}
        onSuccess={fetchGoals}
        initialGoal={editingGoal}
      />
    </div>
  );
};
