import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: true,
      index: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true, // positive = income / SIP deposit, negative = spend / outflow
    },
    category: {
      type: String,
      default: 'Uncategorized',
      trim: true,
    },
    source: {
      type: String,
      enum: ['csv', 'sample', 'manual'],
      default: 'sample',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for time-series cash flow queries
transactionSchema.index({ uid: 1, date: -1 });

export const Transaction = mongoose.model('Transaction', transactionSchema);
