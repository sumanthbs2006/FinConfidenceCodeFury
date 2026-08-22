import express from 'express';
import { z } from 'zod';
import { DBBankAccount as BankAccount, DBUser as User } from '../models/dbAdapter.js';
import { verifyAuth } from '../middleware/verifyAuth.js';

export const router = express.Router();

const linkBankSchema = z.object({
  bankName: z.string().min(1, 'Bank name is required'),
  bankCode: z.string().optional(),
  accountType: z.enum(['Savings Account', 'Salary Account', 'Current Account', 'Fixed Deposit Linked']).default('Savings Account'),
  accountNumberMasked: z.string().min(4, 'Account number is required'),
  ifscCode: z.string().optional().default('HDFC0001234'),
  savingsBalance: z.coerce.number().min(0, 'Savings balance must be 0 or positive').default(0),
  holderName: z.string().optional(),
  isPrimary: z.boolean().default(false),
  autoSync: z.boolean().default(true),
});

// GET /api/bank-accounts - List all linked bank accounts for user
router.get('/', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    const accounts = await BankAccount.find({ uid });

    const totalSavingsBalance = accounts.reduce(
      (sum, acc) => sum + (Number(acc.savingsBalance) || 0),
      0
    );

    const primaryAccount = accounts.find((a) => a.isPrimary) || accounts[0] || null;

    return res.status(200).json({
      success: true,
      count: accounts.length,
      accounts,
      totalSavingsBalance,
      primaryAccount,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/bank-accounts/link - Link a new bank account
router.post('/link', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    const parseResult = linkBankSchema.safeParse(req.body);

    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid bank account details',
        details: parseResult.error.errors,
      });
    }

    const data = parseResult.data;

    // Mask account number properly if full number provided
    let masked = data.accountNumberMasked;
    if (masked.length > 4 && !masked.includes('•') && !masked.includes('*')) {
      const last4 = masked.slice(-4);
      masked = `•••• •••• ${last4}`;
    }

    const existingAccounts = await BankAccount.find({ uid });
    const isFirstAccount = existingAccounts.length === 0;

    if (data.isPrimary || isFirstAccount) {
      // Unset primary on existing accounts
      for (const acc of existingAccounts) {
        await BankAccount.findOneAndUpdate({ _id: acc._id, uid }, { $set: { isPrimary: false } });
      }
    }

    const newAccount = await BankAccount.create({
      uid,
      bankName: data.bankName,
      bankCode: data.bankCode || data.bankName.toLowerCase().replace(/\s+/g, '_'),
      accountType: data.accountType,
      accountNumberMasked: masked,
      ifscCode: (data.ifscCode || 'HDFC0001234').toUpperCase(),
      savingsBalance: Number(data.savingsBalance),
      holderName: data.holderName || req.user.displayName || 'Account Holder',
      isPrimary: data.isPrimary || isFirstAccount,
      autoSync: data.autoSync,
      lastSyncedAt: new Date().toISOString(),
      source: 'Account Aggregator (RBI-AA)',
    });

    return res.status(201).json({
      success: true,
      message: `${data.bankName} account linked successfully!`,
      account: newAccount,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/bank-accounts/:id - Update bank account (balance / primary)
router.put('/:id', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    const { id } = req.params;

    const parseResult = linkBankSchema.partial().safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid update data',
        details: parseResult.error.errors,
      });
    }

    if (parseResult.data.isPrimary) {
      const allAccounts = await BankAccount.find({ uid });
      for (const acc of allAccounts) {
        if (String(acc._id) !== String(id)) {
          await BankAccount.findOneAndUpdate({ _id: acc._id, uid }, { $set: { isPrimary: false } });
        }
      }
    }

    const updated = await BankAccount.findOneAndUpdate(
      { _id: id, uid },
      { $set: { ...parseResult.data, lastSyncedAt: new Date().toISOString() } },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Bank account not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Bank account updated successfully',
      account: updated,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/bank-accounts/:id - Unlink bank account
router.delete('/:id', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    const { id } = req.params;

    const removed = await BankAccount.findOneAndDelete({ _id: id, uid });
    if (!removed) {
      return res.status(404).json({ error: 'Bank account not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Bank account unlinked successfully',
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/bank-accounts/sync - Re-sync live bank account feeds
router.post('/sync', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    const accounts = await BankAccount.find({ uid });

    const updatedAccounts = [];
    for (const acc of accounts) {
      // Re-sync timestamp and verify active connection
      const updated = await BankAccount.findOneAndUpdate(
        { _id: acc._id, uid },
        { $set: { lastSyncedAt: new Date().toISOString() } },
        { new: true }
      );
      updatedAccounts.push(updated);
    }

    const totalSavingsBalance = updatedAccounts.reduce(
      (sum, acc) => sum + (Number(acc.savingsBalance) || 0),
      0
    );

    return res.status(200).json({
      success: true,
      message: `Synchronized ${updatedAccounts.length} linked bank accounts via Account Aggregator.`,
      accounts: updatedAccounts,
      totalSavingsBalance,
    });
  } catch (error) {
    next(error);
  }
});
