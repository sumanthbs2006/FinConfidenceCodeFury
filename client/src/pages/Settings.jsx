import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TopNav } from '../components/TopNav';
import { apiClient } from '../lib/apiClient';
import { LinkBankAccountModal } from '../components/LinkBankAccountModal';
import {
  Shield,
  RotateCcw,
  User,
  Mail,
  CheckCircle2,
  ArrowRight,
  Sliders,
  Landmark,
  PlusCircle,
  RefreshCw,
  Trash2,
  Star,
  Wallet,
  ShieldCheck,
  Building2,
  CreditCard,
} from 'lucide-react';

const formatINR = (val) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val || 0);
};

export const Settings = () => {
  const { user, mongoUser } = useAuth();
  const navigate = useNavigate();

  const [bankAccounts, setBankAccounts] = useState([]);
  const [totalSavings, setTotalSavings] = useState(0);
  const [loadingBanks, setLoadingBanks] = useState(true);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [syncingBanks, setSyncingBanks] = useState(false);
  const [deletingBankId, setDeletingBankId] = useState(null);

  const fetchBankAccounts = useCallback(async () => {
    try {
      setLoadingBanks(true);
      const res = await apiClient.get('/bank-accounts');
      if (res?.success) {
        setBankAccounts(res.accounts || []);
        setTotalSavings(res.totalSavingsBalance || 0);
      }
    } catch (err) {
      console.error('Failed to fetch linked bank accounts:', err);
    } finally {
      setLoadingBanks(false);
    }
  }, []);

  useEffect(() => {
    fetchBankAccounts();
  }, [fetchBankAccounts]);

  const handleSyncBanks = async () => {
    try {
      setSyncingBanks(true);
      const res = await apiClient.post('/bank-accounts/sync');
      if (res?.success) {
        setBankAccounts(res.accounts || []);
        setTotalSavings(res.totalSavingsBalance || 0);
      }
    } catch (err) {
      console.error('Failed to sync bank accounts:', err);
    } finally {
      setSyncingBanks(false);
    }
  };

  const handleDeleteBank = async (bankId, bankName) => {
    if (!window.confirm(`Are you sure you want to unlink ${bankName}?`)) {
      return;
    }
    try {
      setDeletingBankId(bankId);
      await apiClient.delete(`/bank-accounts/${bankId}`);
      await fetchBankAccounts();
    } catch (err) {
      console.error('Failed to delete bank account:', err);
      alert('Failed to unlink bank account.');
    } finally {
      setDeletingBankId(null);
    }
  };

  const handleSetPrimaryBank = async (bankId) => {
    try {
      await apiClient.put(`/bank-accounts/${bankId}`, { isPrimary: true });
      await fetchBankAccounts();
    } catch (err) {
      console.error('Failed to set primary bank account:', err);
    }
  };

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

  const getBankBadgeColor = (bankName = '') => {
    const b = bankName.toLowerCase();
    if (b.includes('hdfc')) return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
    if (b.includes('sbi') || b.includes('state bank')) return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
    if (b.includes('icici')) return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
    if (b.includes('axis')) return 'bg-pink-500/10 text-pink-400 border-pink-500/20';
    if (b.includes('kotak')) return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col selection:bg-emerald-500/30 selection:text-emerald-200">
      <TopNav onRefreshData={fetchBankAccounts} />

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
            Manage your investor profile, connect bank accounts to track liquid savings, and review risk calibration.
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
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center ring-2 ring-emerald-500/40 text-xl font-bold">
                  {(user?.displayName || user?.email || 'U').charAt(0).toUpperCase()}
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
                  Account ID: {user?.uid}
                </p>
              </div>
            </div>
          </div>

          {/* Linked Bank Accounts & Liquid Savings Card */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold text-white flex items-center gap-2">
                    <Landmark className="w-4 h-4 text-emerald-400" />
                    <span>Linked Bank Accounts & Liquid Savings</span>
                  </h2>
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full">
                    Account Aggregator
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Link your savings and salary accounts to track liquid cash buffers and emergency reserves.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSyncBanks}
                  disabled={syncingBanks || bankAccounts.length === 0}
                  className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition-colors disabled:opacity-40 text-xs flex items-center gap-1.5"
                  title="Re-sync bank balances"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncingBanks ? 'animate-spin text-emerald-400' : ''}`} />
                  <span className="hidden sm:inline">Refresh</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsLinkModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>+ Link Bank Account</span>
                </button>
              </div>
            </div>

            {/* Total Liquid Savings Summary Banner */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950/30 border border-emerald-500/20 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                  <Wallet className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Total Liquid Savings Balance
                  </span>
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-2xl sm:text-3xl font-extrabold font-mono text-white tracking-tight">
                      {formatINR(totalSavings)}
                    </h3>
                    <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" />
                      Live Cash Buffer
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-left sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-800">
                <span className="text-xs text-slate-400 block font-medium">
                  {bankAccounts.length} {bankAccounts.length === 1 ? 'Bank Account' : 'Bank Accounts'} Connected
                </span>
                <span className="text-[11px] text-slate-500 font-mono">
                  256-bit Encrypted via RBI-AA
                </span>
              </div>
            </div>

            {/* List of Connected Bank Accounts */}
            {loadingBanks ? (
              <div className="py-8 text-center text-slate-500 text-xs">
                <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-emerald-400" />
                Loading connected bank accounts...
              </div>
            ) : bankAccounts.length === 0 ? (
              <div className="p-6 sm:p-8 rounded-2xl bg-slate-950/60 border border-slate-800/80 text-center">
                <Building2 className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                <h3 className="text-sm font-bold text-white mb-1">
                  No Bank Accounts Linked Yet
                </h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto mb-4">
                  Link your HDFC, SBI, ICICI, Axis, or other bank accounts via Account Aggregator to automatically see your total savings, liquid balance, and cash runway.
                </p>
                <button
                  type="button"
                  onClick={() => setIsLinkModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 font-semibold text-xs border border-emerald-500/30 transition-colors"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Connect Your First Bank</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {bankAccounts.map((acc) => {
                  const badgeColor = getBankBadgeColor(acc.bankName);
                  return (
                    <div
                      key={acc._id}
                      className={`p-4 rounded-2xl border transition-all flex flex-col justify-between group relative ${
                        acc.isPrimary
                          ? 'bg-slate-950/80 border-emerald-500/30 shadow-lg shadow-emerald-500/5'
                          : 'bg-slate-950/50 border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        {/* Top: Bank Name & Actions */}
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <div className="flex items-center gap-2">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badgeColor}`}>
                              {acc.bankName}
                            </span>
                            {acc.isPrimary && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                                <Star className="w-2.5 h-2.5 fill-emerald-400" />
                                Primary
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1">
                            {!acc.isPrimary && (
                              <button
                                type="button"
                                onClick={() => handleSetPrimaryBank(acc._id)}
                                className="p-1 rounded-lg text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors text-[10px] font-semibold"
                                title="Set as primary savings account"
                              >
                                Set Primary
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleDeleteBank(acc._id, acc.bankName)}
                              disabled={deletingBankId === acc._id}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                              title="Unlink bank account"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Account Number & IFSC */}
                        <div className="flex items-center justify-between text-xs text-slate-400 mb-3 font-mono">
                          <span>{acc.accountNumberMasked || '•••• •••• ****'}</span>
                          <span className="text-[10px] text-slate-500 uppercase">{acc.ifscCode || 'IFSC'}</span>
                        </div>

                        {/* Savings Balance */}
                        <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
                          <div>
                            <span className="text-[10px] font-semibold uppercase text-slate-500 block">
                              {acc.accountType || 'Savings Account'}
                            </span>
                            <span className="text-lg font-bold font-mono text-white">
                              {formatINR(acc.savingsBalance)}
                            </span>
                          </div>

                          <span className="text-[10px] text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20 font-medium">
                            <ShieldCheck className="w-3 h-3" />
                            Verified
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 pt-2 border-t border-slate-900 flex items-center justify-between text-[10px] text-slate-500">
                        <span>Synced: {new Date(acc.lastSyncedAt || acc.createdAt).toLocaleDateString()}</span>
                        <span className="text-slate-400">{acc.source || 'Account Aggregator'}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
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

      {/* Link Bank Account Modal */}
      <LinkBankAccountModal
        isOpen={isLinkModalOpen}
        onClose={() => setIsLinkModalOpen(false)}
        onAccountLinked={fetchBankAccounts}
      />
    </div>
  );
};
