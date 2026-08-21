import mongoose from 'mongoose';

const holdingSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: true,
      index: true,
    },
    type: {
      type: String,
      required: true,
      enum: ['equity_mf', 'debt_mf', 'stock', 'sip', 'gold', 'other'],
      default: 'other',
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    units: {
      type: Number,
      default: 1,
      min: 0,
    },
    investedAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    currentValue: {
      type: Number,
      required: true,
      min: 0,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      default: 'General',
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
    source: {
      type: String,
      enum: ['csv', 'sample', 'manual'],
      default: 'manual',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for user queries
holdingSchema.index({ uid: 1, type: 1 });

export const Holding = mongoose.model('Holding', holdingSchema);
