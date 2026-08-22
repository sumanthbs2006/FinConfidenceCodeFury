import express from 'express';
import { z } from 'zod';
import { verifyAuth } from '../middleware/verifyAuth.js';
import {
  DBHolding as Holding,
  DBTransaction as Transaction,
  DBGoal as Goal,
  DBUser as User,
  DBInsight as Insight,
} from '../models/dbAdapter.js';

import { buildUserFinancialContext } from '../services/insightPrompt.js';
import {
  generateGeminiInsight,
  answerFinancialQuestion,
} from '../services/geminiClient.js';

const router = express.Router();

const chatSchema = z.object({
  question: z.string().min(2, 'Question must be at least 2 characters').max(500),
  chatHistory: z
    .array(
      z.object({
        sender: z.enum(['user', 'assistant']),
        text: z.string(),
      })
    )
    .optional()
    .default([]),
});

// GET /api/insights/latest - Fetch last cached insight for user
router.get('/latest', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    const latest = await Insight.findOne({ uid }).sort({ generatedAt: -1 });

    if (!latest) {
      return res.status(200).json({
        success: true,
        hasInsight: false,
        message: 'No previous AI insights found. Click Generate to create one.',
      });
    }

    return res.status(200).json({
      success: true,
      hasInsight: true,
      data: {
        id: latest._id,
        text: latest.text,
        source: latest.source,
        generatedAt: latest.generatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/insights/generate - Explicitly regenerate AI insight and cache result
router.post('/generate', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;

    const [user, holdings, transactions, goals] = await Promise.all([
      User.findOne({ uid }),
      Holding.find({ uid }),
      Transaction.find({ uid }),
      Goal.find({ uid }),
    ]);

    const context = buildUserFinancialContext({
      user,
      holdings,
      transactions,
      goals,
    });

    const result = await generateGeminiInsight(context);

    // Cache insight in MongoDB
    const insightDoc = await Insight.create({
      uid,
      text: result.text,
      source: result.source,
      summarySnapshot: {
        totalNetWorth: context.portfolio.totalNetWorth,
        totalInvested: context.portfolio.totalInvested,
        equityPercent: context.portfolio.equityPercent,
        debtPercent: context.portfolio.debtPercent,
        riskProfile: context.profile.riskProfile,
        activeGoalsCount: context.goals.totalGoals,
        totalMonthlySip: context.goals.totalCommittedGoalSip,
        monthlySurplus: context.cashFlow.avgMonthlySurplus,
      },
      generatedAt: new Date(),
    });

    return res.status(200).json({
      success: true,
      data: {
        id: insightDoc._id,
        text: insightDoc.text,
        source: insightDoc.source,
        generatedAt: insightDoc.generatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/insights/chat - Interactive grounded Q&A
router.post('/chat', verifyAuth, async (req, res, next) => {
  try {
    const parseResult = chatSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid chat request',
        details: parseResult.error.errors,
      });
    }

    const { question, chatHistory } = parseResult.data;
    const { uid } = req.user;

    const [user, holdings, transactions, goals] = await Promise.all([
      User.findOne({ uid }),
      Holding.find({ uid }),
      Transaction.find({ uid }),
      Goal.find({ uid }),
    ]);

    const context = buildUserFinancialContext({
      user,
      holdings,
      transactions,
      goals,
    });

    const result = await answerFinancialQuestion({
      question,
      financialContext: context,
      chatHistory,
    });

    const answer = typeof result === 'string' ? result : result.text;
    const source = typeof result === 'object' ? result.source : 'gemini-api';
    const model = typeof result === 'object' ? result.model : undefined;

    return res.status(200).json({
      success: true,
      answer,
      source,
      model,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
