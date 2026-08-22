import mongoose from 'mongoose';

const insightSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: true,
      index: true,
    },
    text: {
      type: String,
      required: true,
    },
    summarySnapshot: {
      totalNetWorth: Number,
      totalInvested: Number,
      equityPercent: Number,
      debtPercent: Number,
      riskProfile: String,
      activeGoalsCount: Number,
      totalMonthlySip: Number,
      monthlySurplus: Number,
    },
    source: {
      type: String,
      enum: ['gemini-api', 'heuristic-engine'],
      default: 'gemini-api',
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

insightSchema.index({ uid: 1, generatedAt: -1 });

export const Insight = mongoose.model('Insight', insightSchema);
