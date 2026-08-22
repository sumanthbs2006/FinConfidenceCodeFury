/**
 * FinConfidence Stock & Asset Growth / Depreciation Simulation Engine
 * Computes multi-horizon financial compounding, bull/base/bear trajectories,
 * inflation adjustment, and tax estimates for Indian assets.
 */

export const calculateAssetProjection = ({
  investmentType = 'lumpsum', // 'lumpsum' | 'sip'
  amount = 50000,
  years = 5,
  baseCagr = 15,
  volatility = 'Moderate',
  symbol = 'STOCK',
  assetName = 'Selected Asset',
  currentPrice = 1000,
  inflationRate = 6.0, // 6% average Indian CPI inflation
}) => {
  const t = Math.max(1, Math.min(30, Number(years) || 5));
  const principal = Math.max(100, Number(amount) || 50000);
  const baseRate = Number(baseCagr) / 100;
  const inflation = Number(inflationRate) / 100;

  // Derive risk-adjusted scenario spreads based on asset volatility
  let bullSpread = 0.06; // +6% in bull market
  let bearSpread = 0.14; // -14% in bear / depreciation market

  if (volatility === 'Very High' || volatility === 'High') {
    bullSpread = 0.09;
    bearSpread = 0.18;
  } else if (volatility === 'Low' || volatility === 'Low-Moderate') {
    bullSpread = 0.04;
    bearSpread = 0.08;
  }

  const bullRate = baseRate + bullSpread;
  const bearRate = Math.max(-0.15, baseRate - bearSpread); // Can reflect negative returns / depreciation

  // Helper: Future value calculation
  const calculateFV = (rate, yr, isSip) => {
    if (isSip) {
      const monthlyRate = rate / 12;
      const months = yr * 12;
      if (monthlyRate === 0) return principal * months;
      return principal * (((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate));
    } else {
      return principal * Math.pow(1 + rate, yr);
    }
  };

  // Helper: Total invested capital up to year
  const getInvestedCapital = (yr, isSip) => {
    return isSip ? principal * (yr * 12) : principal;
  };

  const isSip = investmentType === 'sip';
  const totalInvested = getInvestedCapital(t, isSip);

  // Year-by-year trajectory
  const timeline = [];
  for (let yr = 0; yr <= t; yr++) {
    const invested = getInvestedCapital(yr, isSip);
    const baseValue = yr === 0 ? (isSip ? 0 : principal) : Math.round(calculateFV(baseRate, yr, isSip));
    const bullValue = yr === 0 ? (isSip ? 0 : principal) : Math.round(calculateFV(bullRate, yr, isSip));
    const bearValue = yr === 0 ? (isSip ? 0 : principal) : Math.round(calculateFV(bearRate, yr, isSip));
    
    // Real inflation-adjusted purchasing power of the base value
    const realValue = yr === 0 ? (isSip ? 0 : principal) : Math.round(baseValue / Math.pow(1 + inflation, yr));

    timeline.push({
      year: yr,
      label: yr === 0 ? 'Today' : `Year ${yr}`,
      invested,
      baseValue,
      bullValue,
      bearValue,
      realValue,
      baseGain: baseValue - invested,
      baseRoi: invested > 0 ? Math.round(((baseValue - invested) / invested) * 10000) / 100 : 0,
      bullGain: bullValue - invested,
      bearGain: bearValue - invested,
    });
  }

  const finalPoint = timeline[timeline.length - 1];
  const baseCorpus = finalPoint.baseValue;
  const bullCorpus = finalPoint.bullValue;
  const bearCorpus = finalPoint.bearValue;
  const realCorpus = finalPoint.realValue;

  const baseGain = baseCorpus - totalInvested;
  const bullGain = bullCorpus - totalInvested;
  const bearGain = bearCorpus - totalInvested;

  const baseRoi = totalInvested > 0 ? Math.round((baseGain / totalInvested) * 10000) / 100 : 0;
  const bullRoi = totalInvested > 0 ? Math.round((bullGain / totalInvested) * 10000) / 100 : 0;
  const bearRoi = totalInvested > 0 ? Math.round((bearGain / totalInvested) * 10000) / 100 : 0;

  // Multiplier
  const baseMultiplier = totalInvested > 0 ? Math.round((baseCorpus / totalInvested) * 100) / 100 : 1;
  const bullMultiplier = totalInvested > 0 ? Math.round((bullCorpus / totalInvested) * 100) / 100 : 1;
  const bearMultiplier = totalInvested > 0 ? Math.round((bearCorpus / totalInvested) * 100) / 100 : 1;

  // Indian Long-Term Capital Gains Tax Estimate (12.5% on gains > ₹1.25 Lakh if holding >= 1 year)
  let estimatedLtcgTax = 0;
  if (t >= 1 && baseGain > 125000) {
    estimatedLtcgTax = Math.round((baseGain - 125000) * 0.125);
  }
  const postTaxCorpus = baseCorpus - estimatedLtcgTax;

  // Stock Unit count if lumpsum
  const unitsPurchased = currentPrice > 0 ? Math.round((principal / currentPrice) * 100) / 100 : 0;
  const projectedUnitValue = unitsPurchased > 0 ? Math.round((baseCorpus / unitsPurchased) * 100) / 100 : currentPrice;

  return {
    symbol,
    assetName,
    currentPrice,
    investmentType,
    amount: principal,
    years: t,
    baseCagr: Math.round(baseRate * 1000) / 10,
    bullCagr: Math.round(bullRate * 1000) / 10,
    bearCagr: Math.round(bearRate * 1000) / 10,
    totalInvested,
    unitsPurchased,
    projectedUnitValue,
    scenarios: {
      base: {
        corpus: baseCorpus,
        gain: baseGain,
        roi: baseRoi,
        multiplier: baseMultiplier,
        isPositive: baseGain >= 0,
      },
      bull: {
        corpus: bullCorpus,
        gain: bullGain,
        roi: bullRoi,
        multiplier: bullMultiplier,
        isPositive: bullGain >= 0,
      },
      bear: {
        corpus: bearCorpus,
        gain: bearGain,
        roi: bearRoi,
        multiplier: bearMultiplier,
        isPositive: bearGain >= 0,
        isDepreciation: bearGain < 0,
      },
      real: {
        corpus: realCorpus,
        purchasingPowerRetention: totalInvested > 0 ? Math.round((realCorpus / totalInvested) * 100) : 100,
      },
      taxation: {
        estimatedLtcgTax,
        postTaxCorpus,
        exemptionLimit: 125000,
        taxRatePercent: 12.5,
      },
    },
    timeline,
  };
};
