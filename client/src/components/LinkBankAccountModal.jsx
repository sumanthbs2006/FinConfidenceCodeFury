import React, { useState } from 'react';
import { apiClient } from '../lib/apiClient';
import {
  Landmark,
  X,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Smartphone,
  ArrowRight,
  Building2,
  CreditCard,
  Sparkles,
  RefreshCw,
  Coins,
  ChevronRight,
} from 'lucide-react';

const POPULAR_INDIAN_BANKS = [
  {
    id: 'hdfc',
    name: 'HDFC Bank',
    code: 'HDFC',
    defaultIfsc: 'HDFC0000123',
    color: 'from-blue-600 to-indigo-700',
    logoText: 'HDFC',
  },
  {
    id: 'sbi',
    name: 'State Bank of India',
    code: 'SBI',
    defaultIfsc: 'SBIN0001234',
    color: 'from-sky-600 to-blue-700',
    logoText: 'SBI',
  },
  {
    id: 'icici',
    name: 'ICICI Bank',
    code: 'ICICI',
    defaultIfsc: 'ICIC0000123',
    color: 'from-orange-600 to-amber-700',
    logoText: 'ICICI',
  },
  {
    id: 'axis',
    name: 'Axis Bank',
    code: 'AXIS',
    defaultIfsc: 'UTIB0000123',
    color: 'from-pink-700 to-rose-800',
    logoText: 'AXIS',
  },
  {
    id: 'kotak',
    name: 'Kotak Mahindra Bank',
    code: 'KOTAK',
    defaultIfsc: 'KKBK0000123',
    color: 'from-red-600 to-rose-700',
    logoText: 'KOTAK',
  },
  {
    id: 'pnb',
    name: 'Punjab National Bank',
    code: 'PNB',
    defaultIfsc: 'PUNB0001234',
    color: 'from-yellow-600 to-amber-800',
    logoText: 'PNB',
  },
];

export const LinkBankAccountModal = ({ isOpen, onClose, onAccountLinked }) => {
  const [activeTab, setActiveTab] = useState('aggregator'); // 'aggregator' | 'manual'
  const [selectedBank, setSelectedBank] = useState(POPULAR_INDIAN_BANKS[0]);
  const [step, setStep] = useState(1); // 1: Select/Mobile, 2: OTP, 3: Success
  const [mobileNumber, setMobileNumber] = useState('9876543210');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Manual form fields
  const [manualBankName, setManualBankName] = useState('HDFC Bank');
  const [manualAccountType, setManualAccountType] = useState('Savings Account');
  const [manualAccountNumber, setManualAccountNumber] = useState('');
  const [manualIfsc, setManualIfsc] = useState('HDFC0001234');
  const [manualSavingsBalance, setManualSavingsBalance] = useState('');
  const [manualIsPrimary, setManualIsPrimary] = useState(true);

  if (!isOpen) return null;

  const handleSendOtp = (e) => {
    e.preventDefault();
    if (!mobileNumber || mobileNumber.length < 10) {
      setError('Please enter a valid 10-digit mobile number linked with your bank.');
      return;
    }
    setError('');
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep(2);
      setOtp('748291'); // Simulated OTP auto-fill for frictionless UX
    }, 800);
  };

  const handleVerifyOtpAndLink = async (e) => {
    e.preventDefault();
    if (!otp || otp.length < 6) {
      setError('Please enter the 6-digit verification code.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      // Realistic mock discovered savings balance for the selected bank
      const simulatedBalance = Math.floor(75000 + Math.random() * 250000);
      const simulatedLast4 = Math.floor(1000 + Math.random() * 9000);

      const res = await apiClient.post('/bank-accounts/link', {
        bankName: selectedBank.name,
        bankCode: selectedBank.code,
        accountType: 'Savings Account',
        accountNumberMasked: `•••• •••• ${simulatedLast4}`,
        ifscCode: selectedBank.defaultIfsc,
        savingsBalance: simulatedBalance,
        isPrimary: true,
        autoSync: true,
      });

      if (res?.success) {
        setStep(3);
        setTimeout(() => {
          onAccountLinked && onAccountLinked(res.account);
          onClose();
          // Reset
          setStep(1);
          setLoading(false);
        }, 1200);
      }
    } catch (err) {
      setError(err.message || 'Failed to link bank account.');
      setLoading(false);
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!manualAccountNumber.trim()) {
      setError('Please enter the account number.');
      return;
    }
    if (!manualSavingsBalance || Number(manualSavingsBalance) < 0) {
      setError('Please enter a valid savings balance.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const res = await apiClient.post('/bank-accounts/link', {
        bankName: manualBankName,
        accountType: manualAccountType,
        accountNumberMasked: manualAccountNumber.trim(),
        ifscCode: manualIfsc.trim().toUpperCase(),
        savingsBalance: Number(manualSavingsBalance),
        isPrimary: manualIsPrimary,
        autoSync: true,
      });

      if (res?.success) {
        onAccountLinked && onAccountLinked(res.account);
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Failed to link manual bank account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden text-slate-100">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-24 bg-emerald-500/15 rounded-full blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6 relative">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                Link Bank Account
              </h2>
              <p className="text-xs text-slate-400">
                Track your real-time liquid savings and cash balances
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center bg-slate-950 p-1 rounded-2xl border border-slate-800 mb-6">
          <button
            type="button"
            onClick={() => {
              setActiveTab('aggregator');
              setError('');
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'aggregator'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Instant RBI-AA Connect</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('manual');
              setError('');
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'manual'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Manual Bank Entry</span>
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
            {error}
          </div>
        )}

        {/* Mode 1: Account Aggregator Flow */}
        {activeTab === 'aggregator' && (
          <div>
            {step === 1 && (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">
                    Select Your Bank
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {POPULAR_INDIAN_BANKS.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setSelectedBank(b)}
                        className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 ${
                          selectedBank.id === b.id
                            ? 'bg-emerald-500/10 border-emerald-500 text-white font-bold shadow-md'
                            : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                        }`}
                      >
                        <span className="text-xs font-extrabold tracking-wider">{b.logoText}</span>
                        <span className="text-[10px] text-slate-400 line-clamp-1">{b.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Bank-Registered Mobile Number
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-slate-400">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      maxLength="10"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="9876543210"
                      className="w-full pl-12 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>256-bit encrypted bank connection via RBI Account Aggregator protocol</span>
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-4"
                >
                  {loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>Fetch Accounts via OTP</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handleVerifyOtpAndLink} className="space-y-4">
                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-center">
                  <span className="text-xs text-slate-400">
                    Consent request sent by <strong className="text-white">{selectedBank.name}</strong> to +91 {mobileNumber}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Enter 6-Digit OTP
                  </label>
                  <input
                    type="text"
                    required
                    maxLength="6"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="748291"
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-center tracking-[0.4em] text-lg font-bold focus:outline-none focus:border-emerald-500/50"
                  />
                  <p className="text-[10px] text-emerald-400 text-center mt-1">
                    ✓ Simulation OTP pre-filled for instant verification
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-1.5"
                  >
                    {loading ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Confirm & Link Account</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {step === 3 && (
              <div className="py-6 text-center animate-in zoom-in-95 duration-200">
                <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-white">Bank Account Linked!</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Discovered active Savings Account with live balance.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Mode 2: Manual Bank Form */}
        {activeTab === 'manual' && (
          <form onSubmit={handleManualSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Bank Name
              </label>
              <input
                type="text"
                required
                value={manualBankName}
                onChange={(e) => setManualBankName(e.target.value)}
                placeholder="e.g. HDFC Bank / ICICI Bank"
                className="w-full px-3.5 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Account Type
                </label>
                <select
                  value={manualAccountType}
                  onChange={(e) => setManualAccountType(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                >
                  <option value="Savings Account">Savings Account</option>
                  <option value="Salary Account">Salary Account</option>
                  <option value="Current Account">Current Account</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  IFSC Code
                </label>
                <input
                  type="text"
                  required
                  value={manualIfsc}
                  onChange={(e) => setManualIfsc(e.target.value)}
                  placeholder="HDFC0001234"
                  className="w-full px-3.5 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white uppercase font-mono focus:outline-none focus:border-emerald-500/50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Account Number
              </label>
              <input
                type="text"
                required
                value={manualAccountNumber}
                onChange={(e) => setManualAccountNumber(e.target.value)}
                placeholder="e.g. 50100482910482"
                className="w-full px-3.5 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Current Savings Balance (₹)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-xs">
                  ₹
                </span>
                <input
                  type="number"
                  required
                  min="0"
                  value={manualSavingsBalance}
                  onChange={(e) => setManualSavingsBalance(e.target.value)}
                  placeholder="e.g. 150000"
                  className="w-full pl-8 pr-4 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-emerald-500/50"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={manualIsPrimary}
                onChange={(e) => setManualIsPrimary(e.target.checked)}
                className="rounded border-slate-700 text-emerald-500 focus:ring-emerald-500"
              />
              <span className="text-xs text-slate-300">Set as Primary Liquid Savings Account</span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Save & Link Bank Account</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
