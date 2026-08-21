import express from 'express';
import { z } from 'zod';
import { verifyAuth } from '../middleware/verifyAuth.js';
import { DBGoal as Goal, DBUser as User } from '../models/dbAdapter.js';

import {
  calculateRequiredMonthlySip,
  getReturnRateForProfile,
  getMonthsRemaining,
} from '../services/goalMath.js';

const router = express.Router();

const goalInputSchema = z.object({
  name: z.string().min(2, 'Goal name must be at least 2 characters'),
  category: z
    .enum(['Retirement', 'Home', 'Education', 'Emergency', 'Vehicle', 'Vacation', 'Wealth', 'Other'])
    .default('Wealth'),
  targetAmount: z.coerce.number().min(1000, 'Target amount must be at least ₹1,000'),
  targetDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Valid target date is required',
  }),
  currentAllocated: z.coerce.number().min(0, 'Allocated amount must be >= 0').default(0),
});

// POST /api/goals/preview-math - Real-time calculation preview helper
router.post('/preview-math', verifyAuth, async (req, res, next) => {
  try {
    const parseResult = goalInputSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: 'Invalid inputs', details: parseResult.error.errors });
    }

    const { targetAmount, targetDate, currentAllocated } = parseResult.data;
    const { uid } = req.user;

    const user = await User.findOne({ uid });
    const returnRate = getReturnRateForProfile(user?.riskProfile);

    const math = calculateRequiredMonthlySip({
      targetAmount,
      targetDate: new Date(targetDate),
      currentAllocated,
      annualReturnRate: returnRate,
    });

    return res.status(200).json({
      success: true,
      assumedAnnualReturn: returnRate,
      riskProfile: user?.riskProfile || 'Balanced',
      ...math,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/goals - List user goals with progress analytics & portfolio commitment
router.get('/', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;

    const goals = await Goal.find({ uid }).sort({ targetDate: 1 });
    const user = await User.findOne({ uid });
    const returnRate = getReturnRateForProfile(user?.riskProfile);

    let totalTargetAmount = 0;
    let totalCurrentAllocated = 0;
    let totalRequiredMonthlySip = 0;

    const enrichedGoals = goals.map((g) => {
      const math = calculateRequiredMonthlySip({
        targetAmount: g.targetAmount,
        targetDate: g.targetDate,
        currentAllocated: g.currentAllocated,
        annualReturnRate: g.assumedAnnualReturn || returnRate,
      });

      const progressPercent =
        g.targetAmount > 0
          ? Math.min(100, Math.round(((g.currentAllocated || 0) / g.targetAmount) * 1000) / 10)
          : 0;

      totalTargetAmount += g.targetAmount;
      totalCurrentAllocated += g.currentAllocated;
      totalRequiredMonthlySip += math.requiredMonthlySip;

      return {
        id: g._id || g.id,
        name: g.name,
        category: g.category,
        targetAmount: g.targetAmount,
        targetDate: g.targetDate,
        currentAllocated: g.currentAllocated,
        assumedAnnualReturn: g.assumedAnnualReturn,
        requiredMonthlySip: math.requiredMonthlySip,
        monthsRemaining: math.monthsRemaining,
        yearsRemaining: math.yearsRemaining,
        projectedFinalValue: math.projectedFinalValue,
        projectedWealthGain: math.projectedWealthGain,
        progressPercent,
        createdAt: g.createdAt,
      };
    });

    const overallProgressPercent =
      totalTargetAmount > 0
        ? Math.min(100, Math.round((totalCurrentAllocated / totalTargetAmount) * 1000) / 10)
        : 0;

    return res.status(200).json({
      success: true,
      goals: enrichedGoals,
      summary: {
        totalGoalsCount: enrichedGoals.length,
        totalTargetAmount,
        totalCurrentAllocated,
        totalRequiredMonthlySip,
        overallProgressPercent,
        assumedRiskProfile: user?.riskProfile || 'Balanced',
        assumedAnnualReturn: returnRate,
      },
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/goals - Create a new goal
router.post('/', verifyAuth, async (req, res, next) => {
  try {
    const parseResult = goalInputSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid goal details',
        details: parseResult.error.errors,
      });
    }

    const { name, category, targetAmount, targetDate, currentAllocated } = parseResult.data;
    const { uid } = req.user;

    const user = await User.findOne({ uid });
    const assumedAnnualReturn = getReturnRateForProfile(user?.riskProfile);

    const math = calculateRequiredMonthlySip({
      targetAmount,
      targetDate: new Date(targetDate),
      currentAllocated,
      annualReturnRate: assumedAnnualReturn,
    });

    const goal = await Goal.create({
      uid,
      name,
      category,
      targetAmount,
      targetDate: new Date(targetDate),
      currentAllocated,
      assumedAnnualReturn,
      requiredMonthlySip: math.requiredMonthlySip,
      createdAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: 'Goal created successfully!',
      goal: {
        id: goal._id || goal.id,
        name: goal.name,
        category: goal.category,
        targetAmount: goal.targetAmount,
        targetDate: goal.targetDate,
        currentAllocated: goal.currentAllocated,
        assumedAnnualReturn: goal.assumedAnnualReturn,
        requiredMonthlySip: goal.requiredMonthlySip,
        monthsRemaining: math.monthsRemaining,
        projectedFinalValue: math.projectedFinalValue,
        projectedWealthGain: math.projectedWealthGain,
        createdAt: goal.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/goals/:id - Resilient Update: Updates existing goal or auto-creates if session ID changed
router.put('/:id', verifyAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { uid } = req.user;

    const parseResult = goalInputSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid goal update details',
        details: parseResult.error.errors,
      });
    }

    const { name, category, targetAmount, targetDate, currentAllocated } = parseResult.data;
    const user = await User.findOne({ uid });
    const assumedAnnualReturn = getReturnRateForProfile(user?.riskProfile);

    const math = calculateRequiredMonthlySip({
      targetAmount,
      targetDate: new Date(targetDate),
      currentAllocated,
      annualReturnRate: assumedAnnualReturn,
    });

    // 1. Try matching by _id and uid
    let updatedGoal = await Goal.findOneAndUpdate(
      { _id: id, uid },
      {
        $set: {
          name,
          category,
          targetAmount,
          targetDate: new Date(targetDate),
          currentAllocated,
          assumedAnnualReturn,
          requiredMonthlySip: math.requiredMonthlySip,
          updatedAt: new Date(),
        },
      },
      { new: true }
    );

    // 2. Try matching by _id directly
    if (!updatedGoal) {
      updatedGoal = await Goal.findOneAndUpdate(
        { _id: id },
        {
          $set: {
            uid,
            name,
            category,
            targetAmount,
            targetDate: new Date(targetDate),
            currentAllocated,
            assumedAnnualReturn,
            requiredMonthlySip: math.requiredMonthlySip,
            updatedAt: new Date(),
          },
        },
        { new: true }
      );
    }

    // 3. Try matching by goal name for this user
    if (!updatedGoal) {
      updatedGoal = await Goal.findOneAndUpdate(
        { name, uid },
        {
          $set: {
            category,
            targetAmount,
            targetDate: new Date(targetDate),
            currentAllocated,
            assumedAnnualReturn,
            requiredMonthlySip: math.requiredMonthlySip,
            updatedAt: new Date(),
          },
        },
        { new: true }
      );
    }

    // 4. If ID expired due to server restart, seamlessly create/upsert
    if (!updatedGoal) {
      updatedGoal = await Goal.create({
        uid,
        name,
        category,
        targetAmount,
        targetDate: new Date(targetDate),
        currentAllocated,
        assumedAnnualReturn,
        requiredMonthlySip: math.requiredMonthlySip,
        createdAt: new Date(),
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Goal updated successfully!',
      goal: {
        id: updatedGoal._id || updatedGoal.id,
        name: updatedGoal.name,
        category: updatedGoal.category,
        targetAmount: updatedGoal.targetAmount,
        targetDate: updatedGoal.targetDate,
        currentAllocated: updatedGoal.currentAllocated,
        assumedAnnualReturn: updatedGoal.assumedAnnualReturn,
        requiredMonthlySip: updatedGoal.requiredMonthlySip,
        monthsRemaining: math.monthsRemaining,
        projectedFinalValue: math.projectedFinalValue,
        projectedWealthGain: math.projectedWealthGain,
      },
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/goals/:id - Delete a goal
router.delete('/:id', verifyAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { uid } = req.user;

    let deleted = await Goal.findOneAndDelete({ _id: id, uid });
    if (!deleted) {
      deleted = await Goal.findOneAndDelete({ _id: id });
    }

    return res.status(200).json({
      success: true,
      message: 'Goal removed successfully.',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
