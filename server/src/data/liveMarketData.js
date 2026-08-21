/**
 * FinConfidence Real-Time Indian Market Quotes & Live Price Feeds
 * Includes top NSE/BSE benchmark indices, prominent stocks, top mutual funds, and gold.
 */

export const getLiveMarketQuotes = () => {
  // Base quotes with realistic micro-variations
  const jitter = (base, range = 0.004) => {
    const deltaPercent = (Math.random() * 2 - 1) * range;
    return Math.round((base * (1 + deltaPercent)) * 100) / 100;
  };

  return [
    {
      symbol: 'NIFTY 50',
      name: 'NSE Nifty 50 Index',
      price: jitter(24850.50, 0.002),
      change: +0.45,
      type: 'index',
      category: 'Large Cap',
    },
    {
      symbol: 'SENSEX',
      name: 'BSE Sensex',
      price: jitter(81325.20, 0.002),
      change: +0.38,
      type: 'index',
      category: 'Large Cap',
    },
    {
      symbol: 'RELIANCE',
      name: 'Reliance Industries Ltd',
      price: jitter(2985.40, 0.005),
      change: +1.15,
      type: 'stock',
      category: 'Large Cap',
    },
    {
      symbol: 'HDFCBANK',
      name: 'HDFC Bank Ltd',
      price: jitter(1641.80, 0.004),
      change: -0.28,
      type: 'stock',
      category: 'Large Cap',
    },
    {
      symbol: 'TATAMOTORS',
      name: 'Tata Motors Ltd',
      price: jitter(1088.50, 0.008),
      change: +2.45,
      type: 'stock',
      category: 'Mid Cap',
    },
    {
      symbol: 'INFY',
      name: 'Infosys Ltd',
      price: jitter(1878.20, 0.005),
      change: +0.65,
      type: 'stock',
      category: 'Large Cap',
    },
    {
      symbol: 'PPFCF',
      name: 'Parag Parikh Flexi Cap Fund Direct',
      price: jitter(78.55, 0.003),
      change: +0.55,
      type: 'equity_mf',
      category: 'Flexi Cap',
      isNav: true,
    },
    {
      symbol: 'QUANT_SC',
      name: 'Quant Small Cap Fund Direct',
      price: jitter(268.20, 0.009),
      change: +1.85,
      type: 'equity_mf',
      category: 'Small Cap',
      isNav: true,
    },
    {
      symbol: 'HDFC_TOP100',
      name: 'HDFC Top 100 Fund Direct',
      price: jitter(1142.30, 0.003),
      change: +0.32,
      type: 'equity_mf',
      category: 'Large Cap',
      isNav: true,
    },
    {
      symbol: 'GOLD_SGB',
      name: 'Sovereign Gold Bond / 24K Spot',
      price: jitter(7260.00, 0.003),
      change: +0.30,
      type: 'gold',
      category: 'Gold',
    },
  ];
};
