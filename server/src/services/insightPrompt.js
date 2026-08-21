/**
 * FinConfidence Prompt Builder Service
 * Aggregates user's financial telemetry into a compact, structured data object
 * to ground Claude API responses strictly in real user numbers without PII leaks.
 */

import { analyzePortfolioRisk } from './portfolioRisk.js';
import { categorizeTransaction } from './spendCategorizer.js';

export const buildUserFinancialContext = ({
  user,
  holdings = [],
  transactions = [],
  goals = [],
}) => {
  // 1. Portfolio Aggregation
  const totalInvested = holdings.reduce((sum, h) => sum + (h.investedAmount || 0), 0);
  const totalNetWorth = holdings.reduce((sum, h) => sum + (h.currentValue || 0), 0);
  const totalGainLoss = totalNetWorth - totalInvested;
  const totalGainPercent = totalInvested > 0 ? ((totalGainLoss / totalInvested) * 100).toFixed(1) : '0';

  const riskAnalysis = analyzePortfolioRisk(holdings, user?.riskProfile || 'Balanced');

  const holdingsList = holdings.map((h) => ({
    name: h.name,
    type: h.type,
    category: h.category,
    invested: h.investedAmount,
    currentValue: h.currentValue,
    pnl: h.currentValue - h.investedAmount,
  }));

  // 2. Spend & Cash Flow Aggregation
  let totalInflow = 0;
  let totalOutflow = 0;
  const categoryTotals = {};
  const monthsSet = new Set();

  for (const tx of transactions) {
    const d = new Date(tx.date);
    monthsSet.add(`${d.getFullYear()}-${d.getMonth() + 1}`);

    if (tx.amount > 0) {
      totalInflow += tx.amount;
    } else {
      const spend = Math.abs(tx.amount);
      totalOutflow += spend;
      const cat = tx.category || categorizeTransaction(tx.description, tx.amount);
      categoryTotals[cat] = (categoryTotals[cat] || 0) + spend;
    }
  }

  const monthsCount = Math.max(1, monthsSet.size);
  const avgMonthlyInflow = Math.round(totalInflow / monthsCount);
  const avgMonthlyOutflow = Math.round(totalOutflow / monthsCount);
  const avgMonthlySurplus = avgMonthlyInflow - avgMonthlyOutflow;

  // 3. Goal Aggregation
  const totalCommittedGoalSip = goals.reduce((sum, g) => sum + (g.requiredMonthlySip || 0), 0);
  const goalsList = goals.map((g) => ({
    name: g.name,
    category: g.category,
    targetAmount: g.targetAmount,
    currentAllocated: g.currentAllocated,
    requiredMonthlySip: g.requiredMonthlySip,
    targetDate: g.targetDate,
  }));

  const surplusAfterSips = avgMonthlySurplus - totalCommittedGoalSip;

  return {
    profile: {
      riskProfile: user?.riskProfile || 'Balanced',
      riskScore: user?.riskScore || 50,
    },
    portfolio: {
      totalNetWorth,
      totalInvested,
      totalGainLoss,
      totalGainPercent,
      equityPercent: riskAnalysis.equityPercent,
      debtPercent: riskAnalysis.debtPercent,
      goldPercent: riskAnalysis.goldPercent,
      mismatch: riskAnalysis.mismatch,
      mismatchMessage: riskAnalysis.message,
      holdings: holdingsList,
    },
    cashFlow: {
      avgMonthlyInflow,
      avgMonthlyOutflow,
      avgMonthlySurplus,
      topSpendCategories: categoryTotals,
    },
    goals: {
      totalGoals: goals.length,
      totalCommittedGoalSip,
      surplusAfterSips,
      goalsList,
    },
  };
};

export const getInsightSystemPrompt = () => {
  return `You are FinConfidence AI, an elite, plain-language wealth management analyst and financial confidence coach for Indian investors.
Your purpose is to provide clear, empathetic, jargon-free, and actionable portfolio intelligence grounded STRICTLY in the provided user financial data.

Tone & Style Guidelines:
- Speak in plain, empowering language (no confusing Wall Street or Dalal Street jargon).
- Always reference the user's specific numbers (e.g. ₹ amounts, exact % allocations, specific goal names).
- Structure your response cleanly with clear headings or bullet points:
  1. Executive Summary & Wealth Health (Net worth, returns, asset mix)
  2. Risk Alignment & Asset Mix (Call out any risk mismatches or overexposures)
  3. Cash Flow & Goal Trajectory (Evaluate whether monthly surplus covers required SIPs)
  4. Top 2-3 Actionable Steps (High-impact recommendations)
- Do NOT provide formal certified tax/legal advice; frame advice as educational wealth intelligence.`;
};
