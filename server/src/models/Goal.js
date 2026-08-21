import mongoose from 'mongoose';

const goalSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['Retirement', 'Home', 'Education', 'Emergency', 'Vehicle', 'Vacation', 'Wealth', 'Other'],
      default: 'Wealth',
    },
    targetAmount: {
      type: Number,
      required: true,
      min: 1000,
    },
    targetDate: {
      type: Date,
      required: true,
    },
    currentAllocated: {
      type: Number,
      default: 0,
      min: 0,
    },
    assumedAnnualReturn: {
      type: Number,
      required: true,
      default: 0.10, // 10%
    },
    requiredMonthlySip: {
      type: Number,
      required: true,
      min: 0,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

goalSchema.index({ uid: 1, targetDate: 1 });

export const Goal = mongoose.model('Goal', goalSchema);
