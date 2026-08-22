import express from 'express';
import { z } from 'zod';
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
      const hasBudget = Boolean(user?.budgetBreakdown && Object.keys(user.budgetBreakdown).length > 0);
      return res.status(200).json({
        success: true,
        hasData: hasBudget,
        data: {
          budgetBreakdown: user?.budgetBreakdown || null,
          totalOutflow: user?.monthlyExpenses || 0,
          totalInflow: user?.monthlyIncome || 0,
          avgMonthlyInflow: user?.monthlyIncome || 0,
          avgMonthlyOutflow: user?.monthlyExpenses || 0,
          avgMonthlySurplus: (user?.monthlyIncome || 0) - (user?.monthlyExpenses || 0),
          monthsCount: 0,
          categoryBreakdown: [],
          monthlyTrends: [],
          topSpendCategory: null,
          goalDiagnostic: {
            totalActiveGoals: goals.length,
            totalCommittedGoalSip: goals.reduce((sum, g) => sum + (g.requiredMonthlySip || 0), 0),
            surplusAfterSips: (user?.monthlyIncome || 0) - (user?.monthlyExpenses || 0) - goals.reduce((sum, g) => sum + (g.requiredMonthlySip || 0), 0),
            sipConflict: false,
            conflictStatus: 'healthy',
            conflictSeverity: 'info',
            calloutMessage: 'Enter your monthly salary and categorized expenses above to analyze your cash flow.',
            calloutRecommendation: '',
          },
        },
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
      conflictSeverity = 'critical';
      calloutMessage = `Warning: Committed Goal SIPs (₹${totalCommittedGoalSip.toLocaleString('en-IN')}) exceed your monthly surplus (₹${avgMonthlySurplus.toLocaleString('en-IN')}) by ₹${Math.abs(surplusAfterSips).toLocaleString('en-IN')}/month.`;
      calloutRecommendation = 'Consider extending goal target dates or reducing discretionary expenses in top spending categories.';
    } else if (surplusAfterSips < 5000) {
      conflictStatus = 'tight';
      conflictSeverity = 'warning';
      calloutMessage = `Your committed Goal SIPs leave a tight cash cushion of ~₹${surplusAfterSips.toLocaleString('en-IN')}/month.`;
      calloutRecommendation = 'Build an emergency buffer before adding higher monthly SIP commitments.';
    } else {
      calloutMessage = `Healthy cash flow: Committed Goal SIPs (₹${totalCommittedGoalSip.toLocaleString('en-IN')}/mo) leave ~₹${surplusAfterSips.toLocaleString('en-IN')}/mo uncommitted surplus.`;
      calloutRecommendation = 'Your cash flow comfortably supports all active investment goals.';
    }

    return res.status(200).json({
      success: true,
      hasData: true,
      data: {
        budgetBreakdown: user?.budgetBreakdown || null,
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

// POST /api/spend/budget/set - Direct Monthly Income, Rent, Groceries, Dining & Expenses entry
const setBudgetSchema = z.object({
  monthlySalary: z.coerce.number().min(0, 'Monthly salary must be positive'),
  rent: z.coerce.number().min(0).default(0),
  groceries: z.coerce.number().min(0).default(0),
  dining: z.coerce.number().min(0).default(0),
  orderIn: z.coerce.number().min(0).default(0),
  utilities: z.coerce.number().min(0).default(0),
  transport: z.coerce.number().min(0).default(0),
  shopping: z.coerce.number().min(0).default(0),
  sip: z.coerce.number().min(0).default(0),
});

router.post('/budget/set', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    const parseResult = setBudgetSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid budget data',
        details: parseResult.error.errors,
      });
    }

    const {
      monthlySalary,
      rent,
      groceries,
      dining,
      orderIn,
      utilities,
      transport,
      shopping,
      sip,
    } = parseResult.data;

    const totalExpenses = rent + groceries + dining + orderIn + utilities + transport + shopping + sip;
    const netSurplus = monthlySalary - totalExpenses;

    // Update user profile with budget breakdown
    await User.findOneAndUpdate(
      { uid },
      {
        $set: {
          monthlyIncome: monthlySalary,
          monthlyExpenses: totalExpenses,
          monthlySip: sip,
          budgetBreakdown: {
            monthlySalary,
            rent,
            groceries,
            dining,
            orderIn,
            utilities,
            transport,
            shopping,
            sip,
          },
        },
      },
      { new: true, upsert: true }
    );

    // Populate 6 months of historical transactions based on this precise categorized breakdown
    await Transaction.deleteMany({ uid });

    const newTransactions = [];
    const now = new Date();

    const expenseCategories = [
      { name: 'House Rent & Maintenance', category: 'Rent', amount: rent, day: 1 },
      { name: 'Supermarket Groceries & Essentials', category: 'Groceries', amount: groceries, day: 4 },
      { name: 'Restaurants & Weekend Dining Out', category: 'Dining', amount: dining, day: 10 },
      { name: 'Food Delivery & Online Orders (Swiggy/Zomato)', category: 'Dining', amount: orderIn, day: 14 },
      { name: 'Electricity, Water, Gas & Broadband', category: 'Utilities', amount: utilities, day: 7 },
      { name: 'Fuel, Cab & Commute Transport', category: 'Transport', amount: transport, day: 12 },
      { name: 'Apparel, Gadgets & Lifestyle Shopping', category: 'Shopping', amount: shopping, day: 18 },
      { name: 'Mutual Fund SIP & Long Term Wealth', category: 'Investment SIP', amount: sip, day: 5 },
    ];

    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);

      // Inflow
      if (monthlySalary > 0) {
        newTransactions.push({
          uid,
          description: 'Monthly Salary / Professional Income',
          amount: monthlySalary,
          type: 'inflow',
          category: 'Income',
          date: new Date(monthDate.getFullYear(), monthDate.getMonth(), 1),
        });
      }

      // Categorized Outflows
      for (const exp of expenseCategories) {
        if (exp.amount > 0) {
          newTransactions.push({
            uid,
            description: exp.name,
            amount: -exp.amount,
            type: 'outflow',
            category: exp.category,
            date: new Date(monthDate.getFullYear(), monthDate.getMonth(), exp.day),
          });
        }
      }
    }

    await Transaction.insertMany(newTransactions);

    return res.status(200).json({
      success: true,
      message: 'Monthly budget and categorized spend saved successfully!',
      monthlySalary,
      totalExpenses,
      netSurplus,
    });
  } catch (error) {
    next(error);
  }
});

export default router;

