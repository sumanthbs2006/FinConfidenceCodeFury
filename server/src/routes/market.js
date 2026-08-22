import express from 'express';
import {
  INDIAN_MARKET_ASSETS,
  generateCandlestickHistory,
} from '../data/marketDatabase.js';
import { calculateAssetProjection } from '../services/marketSimulator.js';
import { generateStockScenarioInsight } from '../services/geminiClient.js';

const router = express.Router();

// GET /api/market/assets - Search & list stocks, mutual funds, indices
router.get('/assets', (req, res) => {
  const { query = '', category = 'all' } = req.query;

  let results = [...INDIAN_MARKET_ASSETS];

  if (category && category !== 'all') {
    results = results.filter((a) =>
      a.category.toLowerCase().includes(category.toLowerCase()) ||
      (category === 'stock' && a.category === 'Stock') ||
      (category === 'mf' && a.category === 'Mutual Fund') ||
      (category === 'index' && a.category === 'Index') ||
      (category === 'gold' && a.category === 'Commodity')
    );
  }

  if (query.trim()) {
    const q = query.toLowerCase().trim();
    results = results.filter(
      (a) =>
        a.symbol.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        (a.subCategory && a.subCategory.toLowerCase().includes(q))
    );
  }

  return res.status(200).json({
    success: true,
    count: results.length,
    assets: results,
  });
});

// GET /api/market/history/:symbol - Get OHLC Candlesticks & Technicals for symbol
router.get('/history/:symbol', (req, res) => {
  const { symbol } = req.params;
  const { timeframe = '1M' } = req.query;

  const asset = INDIAN_MARKET_ASSETS.find(
    (a) => a.symbol.toUpperCase() === symbol.toUpperCase()
  ) || INDIAN_MARKET_ASSETS[0];

  const candles = generateCandlestickHistory(
    asset.price,
    timeframe,
    asset.riskLevel === 'Very High' ? 0.025 : 0.015,
    asset.symbol
  );

  // Compute Moving Averages
  const ma20 = [];
  for (let i = 0; i < candles.length; i++) {
    if (i < 19) {
      ma20.push(null);
    } else {
      const slice = candles.slice(i - 19, i + 1);
      const avg = slice.reduce((sum, c) => sum + c.close, 0) / 20;
      ma20.push(Math.round(avg * 100) / 100);
    }
  }

  return res.status(200).json({
    success: true,
    asset,
    timeframe,
    candles,
    technicalIndicators: {
      ma20,
      supportPrice: Math.min(...candles.map((c) => c.low)),
      resistancePrice: Math.max(...candles.map((c) => c.high)),
      avgVolume: Math.round(candles.reduce((sum, c) => sum + c.volume, 0) / candles.length),
    },
  });
});

// GET /api/market/quote/:symbol - Real-time fluctuating single quote
router.get('/quote/:symbol', (req, res) => {
  const { symbol } = req.params;

  const asset = INDIAN_MARKET_ASSETS.find(
    (a) => a.symbol.toUpperCase() === symbol.toUpperCase()
  );

  if (!asset) {
    return res.status(404).json({ error: 'Asset symbol not found.' });
  }

  const tick = (Math.random() * 2 - 1) * 0.0015;
  const price = Math.round(asset.price * (1 + tick) * 100) / 100;
  const change = Math.round((asset.change + tick * 20) * 100) / 100;

  return res.status(200).json({
    success: true,
    asset: {
      ...asset,
      price,
      change,
      lastTick: tick >= 0 ? 'up' : 'down',
    },
  });
});

// POST /api/market/simulate - Compute multi-year appreciation, base, and depreciation stress-test
router.post('/simulate', (req, res) => {
  try {
    const {
      symbol = 'TATAMOTORS',
      assetName,
      investmentType = 'lumpsum',
      amount = 50000,
      years = 5,
      baseCagr,
      volatility,
      currentPrice,
    } = req.body;

    const asset = INDIAN_MARKET_ASSETS.find(
      (a) => a.symbol.toUpperCase() === symbol.toUpperCase()
    );

    const assetCagr = baseCagr !== undefined
      ? Number(baseCagr)
      : (asset?.cagr3y ? parseFloat(asset.cagr3y.replace('%', '')) : 15);

    const assetVol = volatility || asset?.riskLevel || 'Moderate';
    const assetPrice = currentPrice || asset?.price || 1000;
    const name = assetName || asset?.name || symbol;

    const simulation = calculateAssetProjection({
      investmentType,
      amount,
      years,
      baseCagr: assetCagr,
      volatility: assetVol,
      symbol: symbol.toUpperCase(),
      assetName: name,
      currentPrice: assetPrice,
    });

    return res.status(200).json({
      success: true,
      simulation,
    });
  } catch (error) {
    return res.status(400).json({
      error: 'Failed to compute asset projection simulation',
      details: error.message,
    });
  }
});

// POST /api/market/simulate/ai-insight - Generate Gemini AI scenario commentary for 5Y/NY horizon
router.post('/simulate/ai-insight', async (req, res, next) => {
  try {
    const { simulation } = req.body;
    if (!simulation || !simulation.symbol) {
      return res.status(400).json({ error: 'Missing simulation data.' });
    }

    const aiResult = await generateStockScenarioInsight(simulation);

    return res.status(200).json({
      success: true,
      insight: aiResult.text,
      source: aiResult.source,
      model: aiResult.model,
    });
  } catch (error) {
    next(error);
  }
});

export default router;

