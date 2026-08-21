import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../lib/apiClient';
import {
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  TrendingUp,
  Clock,
  HelpCircle,
  LogOut,
} from 'lucide-react';


const DEFAULT_QUESTIONS = [
  {
    id: 'age',
    category: 'Demographics & Horizon',
    title: 'What is your current age bracket?',
    subtitle: 'Helps determine your natural investment compounding runway.',
    options: [
      { id: 'under_25', label: 'Under 25 years', subtext: 'Longest investment runway, highest risk capacity.' },
      { id: '25_35', label: '25 – 35 years', subtext: 'Peak career accumulation stage.' },
      { id: '36_50', label: '36 – 50 years', subtext: 'Balancing wealth growth with family obligations.' },
      { id: 'above_50', label: '50+ years', subtext: 'Capital preservation & retirement preparedness.' },
    ],
  },
  {
    id: 'income',
    category: 'Financial Stability',
    title: 'How would you describe your primary income stream?',
    subtitle: 'Stable cash inflows allow you to endure market volatility comfortably.',
    options: [
      { id: 'salaried_stable', label: 'Stable Salaried / Professional', subtext: 'Predictable monthly inflows and emergency buffer.' },
      { id: 'business_variable', label: 'Business / Freelance (Variable)', subtext: 'Periodic spikes with occasional dry months.' },
      { id: 'student_starting', label: 'Student / Early Career (Starting Out)', subtext: 'Limited income today, high upside potential.' },
      { id: 'fixed_retirement', label: 'Fixed Pension / Retirement Inflow', subtext: 'Strict monthly budget with no active job income.' },
    ],
  },
  {
    id: 'horizon',
    category: 'Time Horizon',
    title: 'When will you need to withdraw a significant portion of this money?',
    subtitle: 'Longer time horizons buffer short-term market drawdowns.',
    options: [
      { id: 'more_7_yrs', label: '7+ Years (Long Term)', subtext: 'Ideal for high equity compounding & wealth creation.' },
      { id: '3_7_yrs', label: '3 – 7 Years (Medium Term)', subtext: 'Allows balanced mix of equity and debt.' },
      { id: '1_3_yrs', label: '1 – 3 Years (Short Term)', subtext: 'Requires defensive allocation to avoid capital loss.' },
      { id: 'less_1_yr', label: 'Under 1 Year (Immediate)', subtext: 'Strictly liquid / debt funds only.' },
    ],
  },
  {
    id: 'crash_reaction',
    category: 'Emotional Risk Tolerance',
    title: 'If the stock market crashed 20% in a month, what would you do?',
    subtitle: 'Real emotional resilience separates paper plans from execution.',
    options: [
      { id: 'buy_dip', label: 'Invest more aggressively (Buy the Dip)', subtext: 'You treat corrections as high-value discount sales.' },
      { id: 'active_rebalance', label: 'Stick to SIP & rebalance systematically', subtext: 'Calm, disciplined approach to portfolio allocation.' },
      { id: 'anxious_hold', label: 'Feel stressed but hold existing funds', subtext: 'Uncomfortable with paper losses but patient.' },
      { id: 'panic_sell', label: 'Sell everything immediately to prevent more loss', subtext: 'Capital security is your highest emotional priority.' },
    ],
  },
  {
    id: 'experience',
    category: 'Domain Experience',
    title: 'What is your level of prior investment experience?',
    subtitle: 'Familiarity with volatility helps calibrate risk suitability.',
    options: [
      { id: 'direct_equity', label: 'Active stock investor / Mutual Fund veteran', subtext: 'Experienced with market cycles and valuations.' },
      { id: 'fd_mf_only', label: 'Fixed Deposits, Gold & occasional SIPs', subtext: 'Familiar with basic financial instruments.' },
      { id: 'crypto_fno', label: 'High-frequency trading / Crypto / F&O', subtext: 'High appetite for volatile asset classes.' },
      { id: 'beginner_none', label: 'First-time investor (Zero prior experience)', subtext: 'Looking for a guided, low-stress starting point.' },
    ],
  },
  {
    id: 'goal',
    category: 'Primary Objective',
    title: 'What is your single most important investment objective?',
    subtitle: 'Aligns your portfolio return targets with your life goals.',
    options: [
      { id: 'aggressive_wealth', label: 'Aggressive wealth multiplication & early retirement', subtext: 'Maximizing returns over 10+ years with higher swings.' },
      { id: 'steady_growth', label: 'Steady wealth accumulation beating inflation', subtext: 'Aiming for 10-12% CAGR with moderate safety nets.' },
      { id: 'wealth_preservation', label: 'Capital safety & emergency protection', subtext: 'Never losing principal is more important than extra return.' },
    ],
  },
];

export const Onboarding = () => {
  const { user, signOutUser, refreshMongoUser } = useAuth();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState(DEFAULT_QUESTIONS);
  const [thresholds, setThresholds] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await apiClient.get('/quiz/questions');
        if (res && res.questions && res.questions.length > 0) {
          setQuestions(res.questions);
        }
      } catch (e) {
        console.warn('Using default questions fallback:', e.message);
      }
    };
    fetchQuestions();
  }, []);

  const currentQ = questions[currentIndex] || questions[0];
  const totalQuestions = questions.length;
  const progressPercent = Math.round(((currentIndex + 1) / totalQuestions) * 100);
  const currentAnswer = selectedAnswers[currentQ.id];

  const handleSelectOption = (optionId) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQ.id]: optionId,
    }));
    setError('');
  };

  const handleNext = async () => {
    if (!currentAnswer) {
      setError('Please select an option before proceeding.');
      return;
    }

    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
      setError('');
    } else {
      // Submit Quiz
      await handleSubmitQuiz();
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setError('');
    }
  };

  const handleSubmitQuiz = async () => {
    setSubmitting(true);
    setError('');

    try {
      const answersPayload = Object.entries(selectedAnswers).map(([questionId, answerId]) => ({
        questionId,
        answerId,
      }));

      const response = await apiClient.post('/quiz/submit', { answers: answersPayload });
      await refreshMongoUser();

      navigate('/risk-result', {
        state: {
          result: response.data,
          fromQuiz: true,
        },
        replace: true,
      });
    } catch (err) {
      console.error('Quiz submission error:', err);
      setError(err.message || 'Failed to submit quiz. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col justify-between relative overflow-hidden">
      {/* Background Ambient Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-emerald-500/10 rounded-full blur-[130px] pointer-events-none -z-10" />

      {/* Header */}
      <header className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-[1px] shadow-md shadow-emerald-500/20">
            <div className="w-full h-full bg-[#0B0F19] rounded-[10px] flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
          </div>
          <span className="font-bold tracking-tight text-white text-base">
            Fin<span className="text-emerald-400">Confidence</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-full border border-slate-800">
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
            <span>Takes ~2 minutes</span>
          </div>

          <button
            onClick={async () => {
              await signOutUser();
              navigate('/login');
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 text-xs font-medium border border-slate-700 transition-colors"
            title="Log out and return to Login screen"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log Out</span>
          </button>
        </div>
      </header>


      {/* Main Quiz Body */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-4 flex flex-col justify-center">
        {/* Progress Bar & Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-medium text-emerald-400 uppercase tracking-wider">
              {currentQ.category || 'Risk Profiling'}
            </span>
            <span className="text-slate-400 font-mono">
              Question {currentIndex + 1} of {totalQuestions} ({progressPercent}%)
            </span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Question Title */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight leading-snug">
            {currentQ.title}
          </h1>
          {currentQ.subtitle && (
            <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
              {currentQ.subtitle}
            </p>
          )}
        </div>

        {/* Options List */}
        <div className="space-y-3 mb-6">
          {currentQ.options.map((opt) => {
            const isSelected = currentAnswer === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectOption(opt.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-start justify-between gap-4 group ${
                  isSelected
                    ? 'bg-emerald-500/10 border-emerald-500/60 shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500/30'
                    : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p
                      className={`text-sm sm:text-base font-semibold ${
                        isSelected ? 'text-emerald-300' : 'text-slate-200 group-hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </p>
                  </div>
                  {opt.subtext && (
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {opt.subtext}
                    </p>
                  )}
                </div>

                <div
                  className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center border transition-all mt-0.5 ${
                    isSelected
                      ? 'bg-emerald-500 border-emerald-500 text-slate-950'
                      : 'border-slate-700 group-hover:border-slate-500'
                  }`}
                >
                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
              </button>
            );
          })}
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Navigation Controls */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800/60">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentIndex === 0 || submitting}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
              currentIndex === 0 || submitting
                ? 'opacity-30 cursor-not-allowed text-slate-500'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={!currentAnswer || submitting}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                <span>Computing Risk Profile...</span>
              </>
            ) : currentIndex === totalQuestions - 1 ? (
              <>
                <span>Complete Profile</span>
                <Sparkles className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </main>

      {/* Footer Info */}
      <footer className="w-full max-w-4xl mx-auto px-4 py-4 text-center text-xs text-slate-500">
        Your answers are scored server-side using standard wealth management risk calibration.
      </footer>
    </div>
  );
};
