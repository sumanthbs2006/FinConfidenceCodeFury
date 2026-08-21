import express from 'express';
import { verifyAuth } from '../middleware/verifyAuth.js';
import { DBTransaction as Transaction, DBGoal as Goal, DBUser as User } from '../models/dbAdapter.js';

import {
  categorizeTransaction,
  CATEGORY_CONFIG,
} from '../services/spendCategorizer.js';

const router = express.Router();

// GET /api/spend/summary - Aggregated Spend Analytics & Goal Conflict Diagnostic
router.get('/summary', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;

    const [transactions, goals, user] = await Promise.all([
      Transaction.find({ uid }).sort({ date: 1 }),
      Goal.find({ uid }),
      User.findOne({ uid }),
    ]);

    if (!transactions || transactions.length === 0) {
      return res.status(200).json({
        success: true,
        hasData: false,
        message: 'No transaction data found. Upload a CSV or load sample data to analyze spending.',
      });
    }

    // 1. Group by Category & Calculate Outflows
    const categoryTotals = {};
    let totalOutflow = 0;
    let totalInflow = 0;
    const monthBuckets = {};

    for (const tx of transactions) {
      // Auto-categorize if missing or 'Uncategorized'
      const category =
        tx.category && tx.category !== 'Uncategorized'
          ? tx.category
          : categorizeTransaction(tx.description, tx.amount);

      const txDate = new Date(tx.date);
      const monthKey = `${txDate.getFullYear()}-${String(txDate.getMonth() + 1).padStart(2, '0')}`;
      const monthLabel = txDate.toLocaleDateString(undefined, { month: 'short', year: '2-digit' });

      if (!monthBuckets[monthKey]) {
        monthBuckets[monthKey] = {
          monthKey,
          month: monthLabel,
          inflow: 0,
          outflow: 0,
          categories: {},
        };
      }

      if (tx.amount < 0) {
        const spend = Math.abs(tx.amount);
        totalOutflow += spend;

        if (!categoryTotals[category]) {
          categoryTotals[category] = {
            category,
            label: CATEGORY_CONFIG[category]?.label || category,
            color: CATEGORY_CONFIG[category]?.color || '#64748B',
            totalAmount: 0,
            transactionCount: 0,
          };
        }
        categoryTotals[category].totalAmount += spend;
        categoryTotals[category].transactionCount += 1;

        monthBuckets[monthKey].outflow += spend;
        monthBuckets[monthKey].categories[category] =
          (monthBuckets[monthKey].categories[category] || 0) + spend;
      } else {
        totalInflow += tx.amount;
        monthBuckets[monthKey].inflow += tx.amount;
      }
    }

    // Format category distribution
    const categoryBreakdown = Object.values(categoryTotals)
      .map((cat) => ({
        ...cat,
        percentage: totalOutflow > 0 ? Math.round((cat.totalAmount / totalOutflow) * 1000) / 10 : 0,
      }))
      .sort((a, b) => b.totalAmount - a.totalAmount);

    // Format monthly trend time-series
    const monthsArray = Object.values(monthBuckets);
    const monthsCount = Math.max(1, monthsArray.length);

    const monthlyTrends = monthsArray.map((m) => ({
      month: m.month,
      inflow: m.inflow,
      outflow: m.outflow,
      netSurplus: m.inflow - m.outflow,
      ...m.categories,
    }));

    const avgMonthlyInflow = Math.round(totalInflow / monthsCount);
    const avgMonthlyOutflow = Math.round(totalOutflow / monthsCount);
    const avgMonthlySurplus = avgMonthlyInflow - avgMonthlyOutflow;

    // 2. Goal Conflict Diagnostic Engine
    const totalCommittedGoalSip = goals.reduce((sum, g) => sum + (g.requiredMonthlySip || 0), 0);
    const surplusAfterSips = avgMonthlySurplus - totalCommittedGoalSip;

    let sipConflict = false;
    let conflictStatus = 'healthy';
    let conflictSeverity = 'info';
    let calloutMessage = '';
    let calloutRecommendation = '';

    if (totalCommittedGoalSip === 0) {
      calloutMessage = `Your monthly savings surplus is ~₹${avgMonthlySurplus.toLocaleString('en-IN')}. Create a goal to put this surplus to work!`;
    } else if (surplusAfterSips < 0) {
      sipConflict = true;
      conflictStatus = 'deficit';
      conflictSeverity = 'alert';
      const deficit = Math.abs(surplusAfterSips);
      calloutMessage = `Spend Alert: Your current monthly outflow (₹${avgMonthlyOutflow.toLocaleString('en-IN')}) leaves only ₹${avgMonthlySurplus.toLocaleString('en-IN')} surplus, creating a ₹${deficit.toLocaleString('en-IN')}/mo shortfall against your ₹${totalCommittedGoalSip.toLocaleString('en-IN')} active goal commitments.`;
      calloutRecommendation = `Discretionary spending in Dining (₹${Math.round((categoryTotals['Dining']?.totalAmount || 0) / monthsCount).toLocaleString('en-IN')}/mo) and Shopping/Entertainment can be trimmed to bridge this deficit and keep your goals on track.`;
    } else if (surplusAfterSips < totalCommittedGoalSip * 0.4) {
      sipConflict = true;
      conflictStatus = 'tight';
      conflictSeverity = 'warning';
      calloutMessage = `Tight Cash Flow: Your monthly surplus of ₹${avgMonthlySurplus.toLocaleString('en-IN')} covers your ₹${totalCommittedGoalSip.toLocaleString('en-IN')} goal SIPs, but leaves an emergency buffer of only ₹${surplusAfterSips.toLocaleString('en-IN')}.`;
      calloutRecommendation = `Avoid taking on new recurring liabilities or impulse expenditures until your emergency buffer expands.`;
    } else {
      conflictStatus = 'healthy';
      conflictSeverity = 'success';
      calloutMessage = `Cash Flow Healthy: Your average monthly surplus of ₹${avgMonthlySurplus.toLocaleString('en-IN')} comfortably covers your ₹${totalCommittedGoalSip.toLocaleString('en-IN')} required goal SIPs with ₹${surplusAfterSips.toLocaleString('en-IN')} extra buffer remaining every month.`;
      calloutRecommendation = `You have healthy cash flow velocity. You can safely step up your SIP contributions by 5–10% to achieve your goals ahead of schedule.`;
    }

    return res.status(200).json({
      success: true,
      hasData: true,
      data: {
        totalOutflow,
        totalInflow,
        avgMonthlyInflow,
        avgMonthlyOutflow,
        avgMonthlySurplus,
        monthsCount,
        categoryBreakdown,
        monthlyTrends,
        topSpendCategory: categoryBreakdown[0] || null,
        goalDiagnostic: {
          totalActiveGoals: goals.length,
          totalCommittedGoalSip,
          surplusAfterSips,
          sipConflict,
          conflictStatus,
          conflictSeverity,
          calloutMessage,
          calloutRecommendation,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/spend/transactions - List all categorized transactions
router.get('/transactions', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    const { category, type } = req.query;

    const filter = { uid };
    if (category && category !== 'all') {
      filter.category = category;
    }
    if (type === 'income') {
      filter.amount = { $gt: 0 };
    } else if (type === 'expense') {
      filter.amount = { $lt: 0 };
    }

    const transactions = await Transaction.find(filter).sort({ date: -1 });

    const enriched = transactions.map((t) => {
      const cat =
        t.category && t.category !== 'Uncategorized'
          ? t.category
          : categorizeTransaction(t.description, t.amount);

      return {
        id: t._id,
        date: t.date,
        description: t.description,
        amount: t.amount,
        category: cat,
        categoryColor: CATEGORY_CONFIG[cat]?.color || '#64748B',
        source: t.source,
      };
    });

    return res.status(200).json({
      success: true,
      transactions: enriched,
      count: enriched.length,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
