import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TopNav } from '../components/TopNav';
import {
  Shield,
  RotateCcw,
  User,
  Mail,
  Calendar,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Sliders,
} from 'lucide-react';

export const Settings = () => {
  const { user, mongoUser } = useAuth();
  const navigate = useNavigate();

  const handleRetakeQuiz = () => {
    navigate('/onboarding');
  };

  const getProfileBadge = (profile) => {
    switch (profile) {
      case 'Conservative':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'Balanced':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'Aggressive':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col">
      <TopNav />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">
            <Sliders className="w-3.5 h-3.5" />
            <span>Account & Risk Preferences</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Settings & Profile
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your investor profile, review risk tolerances, and retake the risk calibration quiz.
          </p>
        </div>

        <div className="space-y-6">
          {/* User Account Card */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800">
            <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              <User className="w-4 h-4 text-emerald-400" />
              <span>User Profile</span>
            </h2>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pb-6 border-b border-slate-800">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'User'}
                  className="w-16 h-16 rounded-2xl object-cover ring-2 ring-slate-700"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center ring-2 ring-emerald-500/40">
                  <User className="w-8 h-8" />
                </div>
              )}

              <div>
                <p className="text-lg font-bold text-white">
                  {user?.displayName || 'Investor'}
                </p>
                <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                  <Mail className="w-3.5 h-3.5" />
                  <span>{user?.email}</span>
                </p>
                <p className="text-[11px] text-slate-500 font-mono mt-1">
                  UID: {user?.uid}
                </p>
              </div>
            </div>
          </div>

          {/* Risk Profile & Retake Card */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base font-semibold text-white flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span>Current Risk Classification</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Your risk profile dictates portfolio mismatch thresholds and goal compounding expectations.
                </p>
              </div>

              <div
                className={`px-3 py-1 rounded-full text-xs font-semibold border ${getProfileBadge(
                  mongoUser?.riskProfile
                )}`}
              >
                {mongoUser?.riskProfile ? `${mongoUser.riskProfile} Profile` : 'Pending Onboarding'}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800/80 mb-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-500 block mb-0.5">Risk Score:</span>
                  <span className="font-bold text-white text-base">
                    {mongoUser?.riskScore != null ? `${mongoUser.riskScore}/100` : 'Not Scored Yet'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-0.5">Last Updated:</span>
                  <span className="text-slate-300">
                    {mongoUser?.riskProfileUpdatedAt
                      ? new Date(mongoUser.riskProfileUpdatedAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })
                      : 'Never'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
              <div>
                <p className="text-xs font-semibold text-slate-300">
                  Has your income, horizon, or loss comfort changed?
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Retaking the quiz will update your asset allocation models and risk mismatch alerts.
                </p>
              </div>

              <button
                type="button"
                onClick={handleRetakeQuiz}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-medium text-xs border border-slate-700 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-emerald-400" />
                <span>Retake Risk Quiz</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
