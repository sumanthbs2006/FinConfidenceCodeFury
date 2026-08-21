import express from 'express';
import multer from 'multer';
import Papa from 'papaparse';
import { z } from 'zod';
import { verifyAuth } from '../middleware/verifyAuth.js';
import { DBHolding as Holding, DBTransaction as Transaction, DBUser as User } from '../models/dbAdapter.js';
import { getSampleHoldings, getSampleTransactions } from '../data/samplePortfolio.js';
import { analyzePortfolioRisk } from '../services/portfolioRisk.js';
import { getVolatilityBenchmark } from '../data/mockVolatility.js';
import { getLiveMarketQuotes } from '../data/liveMarketData.js';

const router = express.Router();

// Multer memory storage config (max 2MB)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only .csv files are supported.'));
    }
  },
});

const csvRowSchema = z.object({
  name: z.string().min(1, 'Holding name is required'),
  type: z.enum(['equity_mf', 'debt_mf', 'stock', 'sip', 'gold', 'other'], {
    errorMap: () => ({ message: 'Type must be one of: equity_mf, debt_mf, stock, sip, gold, other' }),
  }),
  units: z.coerce.number().min(0, 'Units must be >= 0').default(1),
  investedAmount: z.coerce.number().positive('Invested amount must be greater than 0'),
  currentValue: z.coerce.number().positive('Current value must be greater than 0'),
  category: z.string().min(1, 'Category is required').default('General'),
});

// Color mapping for asset types in charts
const TYPE_CONFIG = {
  equity_mf: { label: 'Equity Mutual Funds', color: '#10B981' }, // Emerald
  stock: { label: 'Direct Stocks / Equities', color: '#06B6D4' }, // Cyan
  debt_mf: { label: 'Debt & Fixed Income', color: '#3B82F6' }, // Blue
  gold: { label: 'Gold & Commodities', color: '#F59E0B' }, // Amber
  sip: { label: 'Systematic Investment Plans', color: '#8B5CF6' }, // Purple
  other: { label: 'Alternative / Other', color: '#64748B' }, // Slate
};

// GET /api/portfolio/summary - Aggregated Portfolio Statistics & Charts Data
router.get('/summary', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;

    const holdings = await Holding.find({ uid });
    const transactions = await Transaction.find({ uid }).sort({ date: 1 });

    const totalInvested = holdings.reduce((sum, h) => sum + (h.investedAmount || 0), 0);
    const totalNetWorth = holdings.reduce((sum, h) => sum + (h.currentValue || 0), 0);
    const totalGainLoss = totalNetWorth - totalInvested;
    const totalGainLossPercent = totalInvested > 0 ? (totalGainLoss / totalInvested) * 100 : 0;

    // Aggregate Allocation by Asset Type
    const typeMap = {};
    for (const h of holdings) {
      const type = h.type || 'other';
      if (!typeMap[type]) {
        typeMap[type] = {
          type,
          label: TYPE_CONFIG[type]?.label || type,
          value: 0,
          invested: 0,
          color: TYPE_CONFIG[type]?.color || '#64748B',
        };
      }
      typeMap[type].value += h.currentValue;
      typeMap[type].invested += h.investedAmount;
    }

    const allocationByType = Object.values(typeMap).map((item) => ({
      ...item,
      percentage: totalNetWorth > 0 ? Math.round((item.value / totalNetWorth) * 1000) / 10 : 0,
    }));

    // Aggregate Allocation by Category
    const categoryMap = {};
    for (const h of holdings) {
      const cat = h.category || 'General';
      if (!categoryMap[cat]) {
        categoryMap[cat] = { category: cat, value: 0 };
      }
      categoryMap[cat].value += h.currentValue;
    }

    const allocationByCategory = Object.values(categoryMap).map((item) => ({
      ...item,
      percentage: totalNetWorth > 0 ? Math.round((item.value / totalNetWorth) * 1000) / 10 : 0,
    }));

    // Aggregate 6-Month Cash Flow (Inflows vs Outflows)
    const monthlyCashFlowMap = {};
    for (const tx of transactions) {
      const txDate = new Date(tx.date);
      const monthKey = `${txDate.getFullYear()}-${String(txDate.getMonth() + 1).padStart(2, '0')}`;
      const monthLabel = txDate.toLocaleDateString(undefined, { month: 'short', year: '2-digit' });

      if (!monthlyCashFlowMap[monthKey]) {
        monthlyCashFlowMap[monthKey] = {
          monthKey,
          month: monthLabel,
          inflow: 0,
          outflow: 0,
          netSavings: 0,
        };
      }

      if (tx.amount > 0) {
        monthlyCashFlowMap[monthKey].inflow += tx.amount;
      } else {
        monthlyCashFlowMap[monthKey].outflow += Math.abs(tx.amount);
      }
      monthlyCashFlowMap[monthKey].netSavings =
        monthlyCashFlowMap[monthKey].inflow - monthlyCashFlowMap[monthKey].outflow;
    }

    const cashFlowHistory = Object.values(monthlyCashFlowMap).slice(-6);

    return res.status(200).json({
      success: true,
      data: {
        totalNetWorth,
        totalInvested,
        totalGainLoss,
        totalGainLossPercent,
        holdingCount: holdings.length,
        transactionCount: transactions.length,
        allocationByType,
        allocationByCategory,
        cashFlowHistory,
        hasData: holdings.length > 0,
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/portfolio/holdings - List Holdings
router.get('/holdings', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    const { type, sort = 'currentValue', order = 'desc' } = req.query;

    const filter = { uid };
    if (type && type !== 'all') {
      filter.type = type;
    }

    const sortOrder = order === 'asc' ? 1 : -1;
    const holdings = await Holding.find(filter).sort({ [sort]: sortOrder });

    const enrichedHoldings = holdings.map((h) => {
      const pnl = h.currentValue - h.investedAmount;
      const pnlPercent = h.investedAmount > 0 ? (pnl / h.investedAmount) * 100 : 0;
      return {
        id: h._id,
        type: h.type,
        typeLabel: TYPE_CONFIG[h.type]?.label || h.type,
        name: h.name,
        units: h.units,
        investedAmount: h.investedAmount,
        currentValue: h.currentValue,
        pnl,
        pnlPercent,
        category: h.category,
        source: h.source,
        addedAt: h.addedAt,
      };
    });

    return res.status(200).json({
      success: true,
      holdings: enrichedHoldings,
      count: enrichedHoldings.length,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/portfolio/load-sample - Load realistic sample dataset
router.post('/load-sample', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;

    // Clear existing sample or user data to avoid duplication
    await Holding.deleteMany({ uid });
    await Transaction.deleteMany({ uid });

    const sampleHoldings = getSampleHoldings(uid);
    const sampleTransactions = getSampleTransactions(uid);

    await Holding.insertMany(sampleHoldings);
    await Transaction.insertMany(sampleTransactions);

    console.log(`[Portfolio] Loaded sample dataset for user ${uid}: ${sampleHoldings.length} holdings, ${sampleTransactions.length} transactions`);

    return res.status(200).json({
      success: true,
      message: 'Sample portfolio loaded successfully!',
      holdingsInserted: sampleHoldings.length,
      transactionsInserted: sampleTransactions.length,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/portfolio/upload-csv - Import Holdings from CSV file
router.post('/upload-csv', verifyAuth, upload.single('file'), async (req, res, next) => {
  try {
    const { uid } = req.user;

    if (!req.file) {
      return res.status(400).json({
        error: 'No CSV file provided. Please upload a valid .csv file.',
      });
    }

    const csvString = req.file.buffer.toString('utf8');
    const parsed = Papa.parse(csvString, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      transformHeader: (h) => h.trim().toLowerCase().replace(/[\s_-]+/g, ''),
    });

    if (parsed.errors && parsed.errors.length > 0) {
      return res.status(400).json({
        error: 'Failed to parse CSV file',
        details: parsed.errors,
      });
    }

    const rows = parsed.data;
    if (!rows || rows.length === 0) {
      return res.status(400).json({
        error: 'CSV file is empty or has no readable rows.',
      });
    }

    // Row-level validation
    const validHoldings = [];
    const validationErrors = [];

    rows.forEach((row, index) => {
      // Map potential variations in CSV column headers
      const normalizedRow = {
        name: row.name || row.holdingname || row.assetname || row.instrument,
        type: (row.type || row.assettype || 'equity_mf').toString().toLowerCase().trim(),
        units: Number(row.units || row.quantity || row.qty || 1),
        investedAmount: Number(row.investedamount || row.invested || row.cost || row.buyvalue),
        currentValue: Number(row.currentvalue || row.current || row.marketvalue || row.presentvalue),
        category: row.category || row.sector || row.assetclass || 'General',
      };

      const parseResult = csvRowSchema.safeParse(normalizedRow);
      if (!parseResult.success) {
        validationErrors.push({
          row: index + 2, // 1-indexed plus header row
          data: row,
          errors: parseResult.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`),
        });
      } else {
        validHoldings.push({
          uid,
          ...parseResult.data,
          source: 'csv',
          addedAt: new Date(),
        });
      }
    });

    if (validationErrors.length > 0 && validHoldings.length === 0) {
      return res.status(400).json({
        error: `CSV validation failed. None of the ${rows.length} rows could be imported.`,
        validationErrors,
      });
    }

    // Insert valid rows
    if (validHoldings.length > 0) {
      await Holding.insertMany(validHoldings);
    }

    return res.status(200).json({
      success: true,
      message: `Successfully imported ${validHoldings.length} holding(s).`,
      importedCount: validHoldings.length,
      skippedErrorsCount: validationErrors.length,
      validationErrors: validationErrors.length > 0 ? validationErrors : undefined,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/portfolio/risk-check - Dynamic Risk Profile vs Actual Asset Allocation Mismatch Engine
router.get('/risk-check', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;

    const [holdings, user] = await Promise.all([
      Holding.find({ uid }),
      User.findOne({ uid }),
    ]);

    const riskAnalysis = analyzePortfolioRisk(holdings, user?.riskProfile || 'Balanced');

    return res.status(200).json({
      success: true,
      data: riskAnalysis,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/portfolio/reality-check - Get anti-hype volatility comparison for proposed holding
router.post('/reality-check', verifyAuth, (req, res) => {
  const { category = 'General', type = 'stock', name = 'Asset' } = req.body;
  const benchmark = getVolatilityBenchmark(category, type);

  return res.status(200).json({
    success: true,
    data: {
      proposedName: name,
      category: benchmark.category,
      volatility: benchmark.volatility,
      riskLevel: benchmark.riskLevel,
      riskColor: benchmark.riskColor,
      saferAlternativeName: benchmark.saferAlternativeName,
      saferAlternativeVolatility: benchmark.saferAlternativeVolatility,
      benchmarkName: benchmark.benchmarkName,
      benchmarkVolatility: benchmark.benchmarkVolatility,
      tip: benchmark.tip,
    },
  });
});

// POST /api/portfolio/holdings - Manually persist a new holding
router.post('/holdings', verifyAuth, async (req, res, next) => {
  try {
    const parseResult = csvRowSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid holding data',
        details: parseResult.error.errors,
      });
    }

    const { uid } = req.user;
    const holding = await Holding.create({
      uid,
      ...parseResult.data,
      source: 'manual',
      addedAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: 'Holding added successfully!',
      holding: {
        id: holding._id,
        name: holding.name,
        type: holding.type,
        units: holding.units,
        investedAmount: holding.investedAmount,
        currentValue: holding.currentValue,
        category: holding.category,
        source: holding.source,
        addedAt: holding.addedAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/portfolio/live-market - Get real-time quotes for Indian market benchmarks & instruments
router.get('/live-market', (req, res) => {
  const quotes = getLiveMarketQuotes();
  return res.status(200).json({
    success: true,
    marketStatus: 'NSE / BSE Open',
    timestamp: new Date().toISOString(),
    quotes,
  });
});

// POST /api/portfolio/live-revalue - Fluctuate user holdings by realistic market movement (+/- 0.3% - 1.2%)
router.post('/live-revalue', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    const holdings = await Holding.find({ uid });

    if (!holdings || holdings.length === 0) {
      return res.status(200).json({ success: true, message: 'No holdings to revalue.' });
    }

    for (const h of holdings) {
      // Fluctuate price slightly based on asset type
      const maxDelta = h.type === 'stock' ? 0.015 : h.type === 'equity_mf' ? 0.008 : 0.003;
      const deltaPercent = (Math.random() * 2 - 1) * maxDelta;
      const newValue = Math.max(100, Math.round(h.currentValue * (1 + deltaPercent)));

      if (h.save) {
        h.currentValue = newValue;
        await h.save();
      } else {
        h.currentValue = newValue;
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Portfolio market values updated with live market fluctuations!',
      updatedCount: holdings.length,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/portfolio/clear - Clear user portfolio data
router.delete('/clear', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    await Holding.deleteMany({ uid });
    await Transaction.deleteMany({ uid });

    return res.status(200).json({
      success: true,
      message: 'All holdings and transaction records cleared.',
    });
  } catch (error) {
    next(error);
  }
});

export default router;


