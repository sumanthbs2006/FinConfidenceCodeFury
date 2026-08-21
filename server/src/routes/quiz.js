import express from 'express';
import { z } from 'zod';
import { verifyAuth } from '../middleware/verifyAuth.js';
import { DBUser as User } from '../models/dbAdapter.js';
import {
  calculateRiskProfile,
  QUIZ_QUESTIONS,
  RISK_THRESHOLDS,
} from '../services/riskScoring.js';


const router = express.Router();

const submitQuizSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.string().min(1, 'Question ID is required'),
      answerId: z.string().min(1, 'Answer ID is required'),
    })
  ).min(1, 'At least one answer must be provided'),
});

// GET /api/quiz/questions - Retrieve questionnaire questions & options
router.get('/questions', (req, res) => {
  return res.status(200).json({
    questions: QUIZ_QUESTIONS,
    thresholds: RISK_THRESHOLDS,
  });
});

// POST /api/quiz/submit - Score user answers, update profile and return classification
router.post('/submit', verifyAuth, async (req, res, next) => {
  try {
    const parseResult = submitQuizSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid quiz submission format',
        details: parseResult.error.errors,
      });
    }

    const { answers } = parseResult.data;
    const { uid } = req.user;

    // Calculate risk profile score via pure scoring service
    const evaluation = calculateRiskProfile(answers);

    // Update user in MongoDB
    const updatedUser = await User.findOneAndUpdate(
      { uid },
      {
        $set: {
          riskProfile: evaluation.riskProfile,
          riskScore: evaluation.riskScore,
          riskProfileUpdatedAt: new Date(),
          quizAnswers: evaluation.processedAnswers,
        },
      },
      { new: true, upsert: true }
    );

    return res.status(200).json({
      success: true,
      data: {
        riskProfile: evaluation.riskProfile,
        riskScore: evaluation.riskScore,
        summary: evaluation.summary,
        modelAllocation: evaluation.modelAllocation,
        expectedReturnRate: evaluation.expectedReturnRate,
        updatedAt: updatedUser.riskProfileUpdatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
