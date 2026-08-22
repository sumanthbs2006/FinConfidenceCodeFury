import mongoose from 'mongoose';

const quizAnswerSchema = new mongoose.Schema(
  {
    questionId: { type: String, required: true },
    answerId: { type: String, required: true },
    text: { type: String },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    password: {
      type: String,
      default: null,
    },
    displayName: {
      type: String,
      default: '',
    },
    photoURL: {
      type: String,
      default: '',
    },
    googleId: {
      type: String,
      default: null,
    },
    authProvider: {
      type: String,
      enum: ['google', 'local', 'demo'],
      default: 'local',
    },
    riskProfile: {
      type: String,
      enum: ['Conservative', 'Balanced', 'Aggressive', null],
      default: null,
    },
    riskScore: {
      type: Number,
      default: null,
    },
    riskProfileUpdatedAt: {
      type: Date,
      default: null,
    },
    quizAnswers: {
      type: [quizAnswerSchema],
      default: [],
    },
    configuredNetWorth: {
      type: Number,
      default: 0,
    },
    configuredInvested: {
      type: Number,
      default: 0,
    },
    monthlyIncome: {
      type: Number,
      default: 0,
    },
    monthlyExpenses: {
      type: Number,
      default: 0,
    },
    monthlySip: {
      type: Number,
      default: 0,
    },
    budgetBreakdown: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    strict: false,
  }
);

export const User = mongoose.model('User', userSchema);
