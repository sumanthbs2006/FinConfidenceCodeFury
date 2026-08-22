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

// Keep all accounts cleanly initialized at zero without auto-seeding dummy data
const ensureDemoAccountData = async () => {};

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
    await ensureDemoAccountData(uid);

    const user = await User.findOne({ uid });
    const holdings = await Holding.find({ uid });
    const transactions = await Transaction.find({ uid }).sort({ date: 1 });

    const totalInvestedFromHoldings = holdings.reduce((sum, h) => sum + (h.investedAmount || 0), 0);
    const totalNetWorthFromHoldings = holdings.reduce((sum, h) => sum + (h.currentValue || 0), 0);

    const totalInvested = holdings.length > 0 ? totalInvestedFromHoldings : (user?.configuredInvested || 0);
    const totalNetWorth = holdings.length > 0 ? totalNetWorthFromHoldings : (user?.configuredNetWorth || 0);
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

    // Monthly Cash Flow Aggregation (last 6 months)
    const monthlyCashFlow = {};
    for (const t of transactions) {
      const monthKey = new Date(t.date).toISOString().slice(0, 7); // YYYY-MM
      if (!monthlyCashFlow[monthKey]) {
        monthlyCashFlow[monthKey] = { month: monthKey, inflow: 0, outflow: 0, netSavings: 0 };
      }
      if (t.type === 'inflow') {
        monthlyCashFlow[monthKey].inflow += t.amount;
      } else if (t.type === 'outflow') {
        monthlyCashFlow[monthKey].outflow += t.amount;
      }
    }

    const cashFlowArray = Object.values(monthlyCashFlow)
      .sort((a, b) => a.month.localeCompare(b.month))
      .map((m) => ({
        ...m,
        netSavings: m.inflow - m.outflow,
      }));

    return res.status(200).json({
      success: true,
      summary: {
        totalNetWorth,
        totalInvested,
        totalGainLoss,
        totalGainLossPercent,
        holdingCount: holdings.length,
        allocationByType,
        allocationByCategory,
        monthlyCashFlow: cashFlowArray,
        hasData: holdings.length > 0 || totalNetWorth > 0,
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/portfolio/holdings - List all user holdings
router.get('/holdings', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    await ensureDemoAccountData(uid);

    const holdings = await Holding.find({ uid });
    return res.status(200).json({
      success: true,
      count: holdings.length,
      holdings,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/portfolio/holdings - Add a manual holding
const addHoldingSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  type: z.enum(['equity_mf', 'debt_mf', 'stock', 'sip', 'gold', 'other']),
  units: z.coerce.number().min(0).default(1),
  investedAmount: z.coerce.number().positive('Invested amount must be greater than 0'),
  currentValue: z.coerce.number().positive('Current value must be greater than 0'),
  category: z.string().default('General'),
  ticker: z.string().optional(),
});

router.post('/holdings', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    const parseResult = addHoldingSchema.safeParse(req.body);

    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid holding data',
        details: parseResult.error.errors,
      });
    }

    const newHolding = await Holding.create({
      uid,
      ...parseResult.data,
      source: 'Manual Entry',
      createdAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: 'Holding added successfully',
      holding: newHolding,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/portfolio/holdings/:id - Update a holding
router.put('/holdings/:id', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    const { id } = req.params;
    const parseResult = addHoldingSchema.partial().safeParse(req.body);

    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid update data',
        details: parseResult.error.errors,
      });
    }

    const updated = await Holding.findOneAndUpdate(
      { _id: id, uid },
      { $set: parseResult.data },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Holding not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Holding updated successfully',
      holding: updated,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/portfolio/holdings/:id - Delete a holding
router.delete('/holdings/:id', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    const { id } = req.params;

    const deleted = await Holding.findOneAndDelete({ _id: id, uid });
    if (!deleted) {
      return res.status(404).json({ error: 'Holding not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Holding deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/portfolio/upload-csv - Upload and Parse CSV Portfolio
router.post('/upload-csv', verifyAuth, upload.single('file'), async (req, res, next) => {
  try {
    const { uid } = req.user;

    if (!req.file) {
      return res.status(400).json({ error: 'Please provide a valid CSV file.' });
    }

    const csvContent = req.file.buffer.toString('utf-8');
    const parsed = Papa.parse(csvContent, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
    });

    if (parsed.errors && parsed.errors.length > 0) {
      return res.status(400).json({
        error: 'Error parsing CSV file format.',
        details: parsed.errors,
      });
    }

    const validRows = [];
    const validationErrors = [];

    parsed.data.forEach((row, index) => {
      // Map possible alternate column headers (case-insensitive)
      const mappedRow = {
        name: row.name || row.Name || row['Holding Name'] || row.Instrument || row.Scheme,
        type: (row.type || row.Type || row['Asset Type'] || 'other').toString().toLowerCase().trim(),
        units: row.units || row.Units || row.Quantity || row.Qty || 1,
        investedAmount: row.investedAmount || row.InvestedAmount || row['Invested Amount'] || row.Cost || row.Investment,
        currentValue: row.currentValue || row.CurrentValue || row['Current Value'] || row.Value || row.MarketValue,
        category: row.category || row.Category || row['Asset Class'] || 'General',
      };

      // Map loose type names to standardized enums
      if (mappedRow.type.includes('equity') || mappedRow.type.includes('mutual') || mappedRow.type.includes('mf')) {
        mappedRow.type = 'equity_mf';
      } else if (mappedRow.type.includes('debt') || mappedRow.type.includes('bond') || mappedRow.type.includes('fixed')) {
        mappedRow.type = 'debt_mf';
      } else if (mappedRow.type.includes('stock') || mappedRow.type.includes('share') || mappedRow.type.includes('equity')) {
        mappedRow.type = 'stock';
      } else if (mappedRow.type.includes('sip')) {
        mappedRow.type = 'sip';
      } else if (mappedRow.type.includes('gold') || mappedRow.type.includes('commodity') || mappedRow.type.includes('sgb')) {
        mappedRow.type = 'gold';
      } else {
        mappedRow.type = 'other';
      }

      const result = csvRowSchema.safeParse(mappedRow);
      if (result.success) {
        validRows.push({
          uid,
          ...result.data,
          source: 'CSV Upload',
          createdAt: new Date(),
        });
      } else {
        validationErrors.push({
          row: index + 2, // 1-indexed + header
          errors: result.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`),
        });
      }
    });

    if (validRows.length === 0) {
      return res.status(400).json({
        error: 'No valid holding records found in the uploaded CSV.',
        validationErrors,
      });
    }

    // Insert valid records
    await Holding.insertMany(validRows);

    return res.status(200).json({
      success: true,
      message: `Successfully imported ${validRows.length} holdings from CSV!`,
      importedCount: validRows.length,
      invalidRowCount: validationErrors.length,
      validationErrors: validationErrors.length > 0 ? validationErrors : undefined,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/portfolio/load-sample - Load pre-configured realistic Indian portfolio
router.post('/load-sample', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;

    // Delete existing records to load clean sample set
    await Holding.deleteMany({ uid });
    await Transaction.deleteMany({ uid });

    const sampleHoldings = getSampleHoldings(uid);
    const sampleTransactions = getSampleTransactions(uid);

    await Holding.insertMany(sampleHoldings);
    await Transaction.insertMany(sampleTransactions);

    return res.status(200).json({
      success: true,
      message: 'Realistic Indian portfolio loaded successfully (Stocks, Mutual Funds, Gold & P&L)!',
      holdingsCount: sampleHoldings.length,
      transactionsCount: sampleTransactions.length,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/portfolio/clear - Reset portfolio back to 0
router.delete('/clear', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    await Holding.deleteMany({ uid });
    await Transaction.deleteMany({ uid });
    await User.findOneAndUpdate(
      { uid },
      { $set: { configuredNetWorth: 0, configuredInvested: 0 } }
    );

    return res.status(200).json({
      success: true,
      message: 'Portfolio and transactions have been reset to zero.',
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/portfolio/risk-mismatch - Analyze Stated Risk vs Actual Portfolio Allocation
router.get('/risk-mismatch', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    await ensureDemoAccountData(uid);

    const user = await User.findOne({ uid });
    const holdings = await Holding.find({ uid });

    const userProfile = user?.riskProfile || 'Balanced';
    const analysis = analyzePortfolioRisk(holdings, userProfile);
    const benchmark = getVolatilityBenchmark(userProfile);

    return res.status(200).json({
      success: true,
      userProfile,
      ...analysis,
      volatilityBenchmark: benchmark,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/portfolio/live-market - Get real-time stock & mutual fund market quotes
router.get('/live-market', (req, res) => {
  const quotes = getLiveMarketQuotes();
  return res.status(200).json({
    success: true,
    timestamp: new Date().toISOString(),
    tickers: quotes,
  });
});

// POST /api/portfolio/reality-check - Anti-hype Volatility Reality Check helper
router.post('/reality-check', verifyAuth, (req, res) => {
  const { name, type, category } = req.body;
  const benchmark = getVolatilityBenchmark(category, type);

  return res.status(200).json({
    success: true,
    data: {
      holdingName: name || 'Proposed Asset',
      category: category || 'General',
      type: type || 'stock',
      ...benchmark,
    },
  });
});

// POST /api/portfolio/cashflow/update - Update user monthly income & expenditure and populate transactions
const cashFlowSchema = z.object({
  monthlyIncome: z.coerce.number().min(0, 'Monthly income must be positive'),
  monthlyExpenses: z.coerce.number().min(0, 'Monthly expenses must be positive'),
  monthlySip: z.coerce.number().min(0).default(0),
});

router.post('/cashflow/update', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    const parseResult = cashFlowSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid cashflow data',
        details: parseResult.error.errors,
      });
    }

    const { monthlyIncome, monthlyExpenses, monthlySip } = parseResult.data;

    // Update user profile with monthly income and expenses
    await User.findOneAndUpdate(
      { uid },
      { $set: { monthlyIncome, monthlyExpenses, monthlySip } },
      { new: true }
    );

    // Generate 6 months of historical transactions based on user's exact figures
    await Transaction.deleteMany({ uid });

    const newTransactions = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      // Inflow transaction
      newTransactions.push({
        uid,
        description: 'Monthly Salary / Professional Income',
        amount: monthlyIncome,
        type: 'inflow',
        category: 'Income',
        date: new Date(monthDate.getFullYear(), monthDate.getMonth(), 1),
      });

      // Outflow living expenses
      newTransactions.push({
        uid,
        description: 'Monthly Living Expenses & Bills',
        amount: monthlyExpenses,
        type: 'outflow',
        category: 'Living Expenses',
        date: new Date(monthDate.getFullYear(), monthDate.getMonth(), 15),
      });

      // Outflow SIP if specified
      if (monthlySip > 0) {
        newTransactions.push({
          uid,
          description: 'Monthly Mutual Fund SIP & Equity Investments',
          amount: monthlySip,
          type: 'outflow',
          category: 'Investment & Savings',
          date: new Date(monthDate.getFullYear(), monthDate.getMonth(), 5),
        });
      }
    }

    await Transaction.insertMany(newTransactions);

    return res.status(200).json({
      success: true,
      message: 'Monthly income and expenditures updated successfully!',
      monthlyIncome,
      monthlyExpenses,
      monthlySip,
      netSavings: monthlyIncome - monthlyExpenses - monthlySip,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/portfolio/networth/set - Configure initial total net worth and base asset distribution
const setNetWorthSchema = z.object({
  totalNetWorth: z.coerce.number().positive('Total net worth must be greater than 0'),
  totalInvested: z.coerce.number().min(0).optional(),
  distribution: z
    .object({
      equityMfPercent: z.coerce.number().default(50),
      stocksPercent: z.coerce.number().default(25),
      debtPercent: z.coerce.number().default(15),
      goldPercent: z.coerce.number().default(10),
    })
    .optional(),
});

router.post(['/networth/set', '/net-worth/set'], verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    const parseResult = setNetWorthSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid net worth data',
        details: parseResult.error.errors,
      });
    }

    const { totalNetWorth } = parseResult.data;
    const totalInvested = parseResult.data.totalInvested !== undefined
      ? parseResult.data.totalInvested
      : Math.round(totalNetWorth * 0.85);

    // Save baseline on user profile WITHOUT injecting fake holdings (holdings stay at 0)
    await User.findOneAndUpdate(
      { uid },
      { $set: { configuredNetWorth: totalNetWorth, configuredInvested: totalInvested } },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: `Initial net worth of ₹${totalNetWorth.toLocaleString('en-IN')} configured successfully!`,
      totalNetWorth,
      totalInvested,
      holdingsCount: 0,
    });
  } catch (error) {
    next(error);
  }
});

// Sample Live Indian Market Quotes
const LIVE_INDIAN_MARKET_DATA = [
  { symbol: 'NIFTY 50', name: 'Nifty 50 Index', price: 24852.30, change: 0.65, type: 'index' },
  { symbol: 'SENSEX', name: 'BSE Sensex', price: 81381.15, change: 0.58, type: 'index' },
  { symbol: 'BANK NIFTY', name: 'Nifty Bank Index', price: 51240.80, change: -0.22, type: 'index' },
  { symbol: 'TATA MOTORS', name: 'Tata Motors Ltd', price: 1084.50, change: 1.84, type: 'stock' },
  { symbol: 'RELIANCE', name: 'Reliance Industries', price: 2985.60, change: 0.42, type: 'stock' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', price: 1642.10, change: -0.35, type: 'stock' },
  { symbol: 'INFY', name: 'Infosys Ltd', price: 1894.25, change: 1.15, type: 'stock' },
  { symbol: 'GOLD 24K', name: 'Gold (10g / SGB)', price: 72450.00, change: 0.38, type: 'gold' },
];

// GET /api/portfolio/live-market - Get live fluctuating Indian market quotes
router.get('/live-market', (req, res) => {
  const randomized = LIVE_INDIAN_MARKET_DATA.map((q) => {
    const tick = (Math.random() * 2 - 1) * 0.0015;
    const price = Math.round(q.price * (1 + tick) * 100) / 100;
    const change = Math.round((q.change + tick * 20) * 100) / 100;
    return {
      ...q,
      price,
      change,
      lastTickDirection: tick >= 0 ? 'up' : 'down',
    };
  });

  return res.status(200).json({
    success: true,
    quotes: randomized,
    timestamp: new Date().toISOString(),
  });
});

// POST /api/portfolio/live-revalue - Re-evaluate user portfolio with real-time market movement
router.post('/live-revalue', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    const user = await User.findOne({ uid });
    const holdings = await Holding.find({ uid });

<<<<<<< HEAD
    let netDelta = 0;

    if (holdings.length > 0) {
      for (const h of holdings) {
        if (h.type === 'stock' || h.type === 'equity_mf' || !h.type) {
          const deltaPct = (Math.random() * 2 - 1) * 0.003; // ±0.3%
          const prevVal = h.currentValue;
          h.currentValue = Math.max(1, Math.round(h.currentValue * (1 + deltaPct)));
          netDelta += (h.currentValue - prevVal);
          await h.save();
=======
    for (const h of holdings) {
      if (h.type === 'stock' || h.type === 'equity_mf') {
        const delta = (Math.random() * 2 - 1) * 0.002;
        h.currentValue = Math.max(1, Math.round(h.currentValue * (1 + delta)));
        if (typeof h.save === 'function') {
          await h.save();
        } else {
          await Holding.findOneAndUpdate({ _id: h._id }, { currentValue: h.currentValue });
>>>>>>> 4cbbd01d855f5f1dc705975fd8a007f673105d53
        }
      }
    } else if (user?.configuredNetWorth > 0) {
      const deltaPct = (Math.random() * 2 - 1) * 0.0025;
      const prevVal = user.configuredNetWorth;
      user.configuredNetWorth = Math.max(1, Math.round(user.configuredNetWorth * (1 + deltaPct)));
      netDelta = user.configuredNetWorth - prevVal;
      await user.save();
    }

    return res.status(200).json({
      success: true,
      message: netDelta !== 0
        ? `Portfolio revalued by ${netDelta >= 0 ? '+' : ''}₹${Math.abs(netDelta).toLocaleString('en-IN')}`
        : 'Portfolio revalued against latest market ticks',
      netDelta,
    });
  } catch (error) {
    next(error);
  }
});

export default router;



