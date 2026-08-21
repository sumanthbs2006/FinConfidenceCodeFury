/**
 * FinConfidence Portfolio Risk Insight Engine
 * Compares user's actual holding mix against their stated risk profile
 * and detects allocation mismatches.
 */

export const analyzePortfolioRisk = (holdings = [], statedRiskProfile = 'Balanced') => {
  if (!holdings || holdings.length === 0) {
    return {
      hasData: false,
      mismatch: false,
      portfolioRisk: statedRiskProfile || 'Balanced',
      statedRisk: statedRiskProfile || 'Balanced',
      equityPercent: 0,
      debtPercent: 0,
      goldPercent: 0,
      message: 'No active holdings found. Upload a CSV or load sample data to evaluate portfolio risk alignment.',
      recommendation: null,
      severity: 'info',
    };
  }

  const totalNetWorth = holdings.reduce((sum, h) => sum + (h.currentValue || 0), 0);
  if (totalNetWorth === 0) {
    return {
      hasData: false,
      mismatch: false,
      portfolioRisk: statedRiskProfile || 'Balanced',
      statedRisk: statedRiskProfile || 'Balanced',
      equityPercent: 0,
      debtPercent: 0,
      goldPercent: 0,
      message: 'Portfolio value is zero.',
      recommendation: null,
      severity: 'info',
    };
  }

  let equityValue = 0;
  let debtValue = 0;
  let goldValue = 0;
  let otherValue = 0;

  for (const h of holdings) {
    const val = h.currentValue || 0;
    const type = (h.type || '').toLowerCase();

    if (type === 'equity_mf' || type === 'stock') {
      equityValue += val;
    } else if (type === 'debt_mf') {
      debtValue += val;
    } else if (type === 'gold') {
      goldValue += val;
    } else {
      // Default classification based on category if type is 'other' or 'sip'
      const cat = (h.category || '').toLowerCase();
      if (cat.includes('debt') || cat.includes('liquid') || cat.includes('bond')) {
        debtValue += val;
      } else if (cat.includes('gold') || cat.includes('commodity')) {
        goldValue += val;
      } else {
        equityValue += val;
      }
    }
  }

  const equityPercent = Math.round((equityValue / totalNetWorth) * 1000) / 10;
  const debtPercent = Math.round((debtValue / totalNetWorth) * 1000) / 10;
  const goldPercent = Math.round((goldValue / totalNetWorth) * 1000) / 10;

  // Determine actual portfolio risk classification
  let actualPortfolioRisk = 'Balanced';
  if (equityPercent >= 68) {
    actualPortfolioRisk = 'Aggressive';
  } else if (equityPercent <= 35 || debtPercent >= 55) {
    actualPortfolioRisk = 'Conservative';
  }

  const stated = statedRiskProfile || 'Balanced';
  let mismatch = false;
  let severity = 'info';
  let message = `Your portfolio asset allocation (${equityPercent}% Equity, ${debtPercent}% Debt, ${goldPercent}% Gold) is well-aligned with your ${stated} risk profile.`;
  let recommendation = null;

  if (stated === 'Conservative') {
    // Target: 20% Equity, 70% Debt, 10% Gold
    if (equityPercent > 35) {
      mismatch = true;
      severity = 'alert';
      const excessEquity = Math.round(equityPercent - 20);
      message = `${equityPercent}% of your investments are in high-risk equities and stocks, but your calibrated profile is Conservative (model target: 20% equity).`;
      recommendation = `A standard 15–20% market correction could trigger substantial paper losses exceeding your emotional comfort threshold. Consider systematically shifting ~${excessEquity}% into high-grade short-term debt or liquid mutual funds.`;
    }
  } else if (stated === 'Aggressive') {
    // Target: 80% Equity, 15% Debt, 5% Gold
    if (equityPercent < 55 || debtPercent > 35) {
      mismatch = true;
      severity = 'warning';
      const lagEquity = Math.round(80 - equityPercent);
      message = `Only ${equityPercent}% of your investments are in growth equities, while your calibrated profile is Aggressive (model target: 80% equity).`;
      recommendation = `Your heavy debt allocation (${debtPercent}%) provides high capital safety, but creates a performance drag that may cause your long-term compounding to lag your 13% CAGR wealth target. Consider reallocating ~${lagEquity}% into diversified flexi-cap or index funds.`;
    }
  } else {
    // Stated is 'Balanced' - Target: 55% Equity, 35% Debt, 10% Gold
    if (equityPercent > 72) {
      mismatch = true;
      severity = 'warning';
      const excess = Math.round(equityPercent - 55);
      message = `${equityPercent}% of your portfolio is in equity assets, significantly higher than your Balanced target of ~55%.`;
      recommendation = `Your holdings are skewing aggressive. Taking partial profits on high-flying equities and allocating ~${excess}% to debt funds will lock in gains and reduce drawdown risk.`;
    } else if (debtPercent > 55) {
      mismatch = true;
      severity = 'warning';
      message = `${debtPercent}% of your portfolio is in fixed income and debt, which exceeds your Balanced model target of ~35%.`;
      recommendation = `Increasing systematic monthly SIPs into large-cap mutual funds will ensure your real portfolio return outpaces inflation over time.`;
    }
  }

  return {
    hasData: true,
    mismatch,
    portfolioRisk: actualPortfolioRisk,
    statedRisk: stated,
    equityPercent,
    debtPercent,
    goldPercent,
    totalNetWorth,
    message,
    recommendation,
    severity,
  };
};
