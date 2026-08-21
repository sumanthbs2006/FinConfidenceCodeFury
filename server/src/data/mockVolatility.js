/**
 * FinConfidence Mock Volatility Benchmark Dataset
 * Used for "Reality Check" Anti-Hype Nudge comparisons
 */

export const MOCK_VOLATILITY_BENCHMARKS = {
  'Small Cap': {
    category: 'Small Cap',
    volatility: 28.5, // 28.5% annualized standard deviation
    riskLevel: 'High Risk / High Volatility',
    riskColor: '#EF4444',
    saferAlternativeName: 'Nifty Midcap 150 Index Fund or Flexi Cap',
    saferAlternativeVolatility: 16.2,
    tip: 'Small-cap funds can experience 30–45% drawdowns in market corrections. Standard wealth management guidelines suggest capping small-cap exposure to under 15% of your total equity portfolio.',
    benchmarkName: 'Nifty 50 Index (Large Cap)',
    benchmarkVolatility: 13.8,
  },
  'Thematic / Sectoral': {
    category: 'Thematic / Sectoral',
    volatility: 26.0,
    riskLevel: 'High Sectoral Risk',
    riskColor: '#F97316',
    saferAlternativeName: 'Broad Large & Midcap 250 Index Fund',
    saferAlternativeVolatility: 14.5,
    tip: 'Sectoral thematic funds (e.g. Defence, Tech, PSUs) go through long multi-year stagnation cycles. Broad-market index funds capture sector rotation with lower concentration risk.',
    benchmarkName: 'Nifty 50 Index (Large Cap)',
    benchmarkVolatility: 13.8,
  },
  'Mid Cap': {
    category: 'Mid Cap',
    volatility: 21.0,
    riskLevel: 'Moderate-High Risk',
    riskColor: '#F59E0B',
    saferAlternativeName: 'Nifty 50 Large Cap Index Fund',
    saferAlternativeVolatility: 13.8,
    tip: 'Mid caps offer great growth compounding. Ensure you have a 5+ year holding horizon to smooth out short-term market cycles.',
    benchmarkName: 'Nifty 50 Index (Large Cap)',
    benchmarkVolatility: 13.8,
  },
  'Flexi Cap': {
    category: 'Flexi Cap',
    volatility: 15.2,
    riskLevel: 'Moderate Growth Risk',
    riskColor: '#10B981',
    saferAlternativeName: 'Balanced Advantage / Dynamic Multi-Asset Fund',
    saferAlternativeVolatility: 10.5,
    tip: 'Flexi-cap funds dynamically allocate across large, mid, and small caps. Excellent cornerstone for long-term equity compounding.',
    benchmarkName: 'Nifty 50 Index (Large Cap)',
    benchmarkVolatility: 13.8,
  },
  'Large Cap': {
    category: 'Large Cap',
    volatility: 14.5,
    riskLevel: 'Moderate Bluechip Risk',
    riskColor: '#06B6D4',
    saferAlternativeName: 'Conservative Hybrid / Multi-Asset Allocation Fund',
    saferAlternativeVolatility: 9.8,
    tip: 'Large-cap companies have established balance sheets and pricing power, serving as the bedrock of steady wealth accumulation.',
    benchmarkName: 'Nifty 50 Index (Large Cap)',
    benchmarkVolatility: 13.8,
  },
  Debt: {
    category: 'Debt',
    volatility: 4.2,
    riskLevel: 'Low Volatility / Capital Defense',
    riskColor: '#3B82F6',
    saferAlternativeName: 'Overnight / Liquid Fund / Fixed Deposit',
    saferAlternativeVolatility: 1.8,
    tip: 'Short-term debt and liquid mutual funds provide steady yields with high capital preservation, ideal for emergency funds and goal milestones.',
    benchmarkName: 'CRISIL Short Term Debt Index',
    benchmarkVolatility: 3.5,
  },
  Gold: {
    category: 'Gold',
    volatility: 11.8,
    riskLevel: 'Moderate Safe-Haven',
    riskColor: '#EAB308',
    saferAlternativeName: 'Sovereign Gold Bonds (SGB) with 2.5% Annual Interest',
    saferAlternativeVolatility: 11.5,
    tip: 'Gold acts as a hedge against inflation and currency depreciation. A 5–10% allocation provides downside ballast during market turbulence.',
    benchmarkName: 'MCX Gold Spot Index',
    benchmarkVolatility: 11.8,
  },
  General: {
    category: 'General',
    volatility: 18.0,
    riskLevel: 'Moderate Risk',
    riskColor: '#64748B',
    saferAlternativeName: 'Nifty 50 Index Fund',
    saferAlternativeVolatility: 13.8,
    tip: 'Always verify that proposed new assets align with your overall risk tolerance and time horizon.',
    benchmarkName: 'Nifty 50 Index (Large Cap)',
    benchmarkVolatility: 13.8,
  },
};

export const getVolatilityBenchmark = (category = 'General', type = 'stock') => {
  if (MOCK_VOLATILITY_BENCHMARKS[category]) {
    return MOCK_VOLATILITY_BENCHMARKS[category];
  }

  // Map by type if category is not an exact match
  if (type === 'debt_mf') return MOCK_VOLATILITY_BENCHMARKS['Debt'];
  if (type === 'gold') return MOCK_VOLATILITY_BENCHMARKS['Gold'];
  if (type === 'stock') return MOCK_VOLATILITY_BENCHMARKS['Mid Cap'];
  return MOCK_VOLATILITY_BENCHMARKS['General'];
};
