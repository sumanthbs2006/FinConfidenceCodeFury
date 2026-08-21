/**
 * FinConfidence Risk Scoring Service
 * Pure function mapping weighted questionnaire answers to a standardized (0-100) risk score
 * and classifying into Conservative, Balanced, or Aggressive profile buckets.
 */

export const RISK_THRESHOLDS = {
  CONSERVATIVE_MAX: 33,
  BALANCED_MAX: 66,
  AGGRESSIVE_MAX: 100,
};

export const QUIZ_QUESTIONS = [
  {
    id: 'age',
    category: 'Demographics & Horizon',
    title: 'What is your current age bracket?',
    subtitle: 'Helps determine your natural investment compounding runway.',
    weight: 0.10,
    options: [
      { id: 'under_25', label: 'Under 25 years', score: 90, subtext: 'Longest investment runway, higher risk capacity.' },
      { id: '25_35', label: '25 – 35 years', score: 75, subtext: 'Peak career accumulation stage.' },
      { id: '36_50', label: '36 – 50 years', score: 45, subtext: 'Balancing wealth growth with family obligations.' },
      { id: 'above_50', label: '50+ years', score: 20, subtext: 'Capital preservation & retirement preparedness.' },
    ],
  },
  {
    id: 'income',
    category: 'Financial Stability',
    title: 'How would you describe your primary income stream?',
    subtitle: 'Stable cash inflows allow you to endure market volatility comfortably.',
    weight: 0.15,
    options: [
      { id: 'salaried_stable', label: 'Stable Salaried / Professional', score: 85, subtext: 'Predictable monthly inflows and emergency buffer.' },
      { id: 'business_variable', label: 'Business / Freelance (Variable)', score: 55, subtext: 'Periodic spikes with occasional dry months.' },
      { id: 'student_starting', label: 'Student / Early Career (Starting Out)', score: 45, subtext: 'Limited income today, high upside potential.' },
      { id: 'fixed_retirement', label: 'Fixed Pension / Retirement Inflow', score: 15, subtext: 'Strict monthly budget with no active job income.' },
    ],
  },
  {
    id: 'horizon',
    category: 'Time Horizon',
    title: 'When will you need to withdraw a significant portion of this money?',
    subtitle: 'Longer time horizons buffer short-term market drawdowns.',
    weight: 0.20,
    options: [
      { id: 'more_7_yrs', label: '7+ Years (Long Term)', score: 95, subtext: 'Ideal for high equity compounding & wealth creation.' },
      { id: '3_7_yrs', label: '3 – 7 Years (Medium Term)', score: 70, subtext: 'Allows balanced mix of equity and debt.' },
      { id: '1_3_yrs', label: '1 – 3 Years (Short Term)', score: 35, subtext: 'Requires defensive allocation to avoid capital loss.' },
      { id: 'less_1_yr', label: 'Under 1 Year (Immediate)', score: 10, subtext: 'Strictly liquid / debt funds only.' },
    ],
  },
  {
    id: 'crash_reaction',
    category: 'Emotional Risk Tolerance',
    title: 'If the stock market crashed 20% in a month, what would you do?',
    subtitle: 'Real emotional resilience separates paper plans from execution.',
    weight: 0.25,
    options: [
      { id: 'buy_dip', label: 'Invest more aggressively (Buy the Dip)', score: 95, subtext: 'You treat corrections as high-value discount sales.' },
      { id: 'active_rebalance', label: 'Stick to SIP & rebalance systematically', score: 80, subtext: 'Calm, disciplined approach to portfolio allocation.' },
      { id: 'anxious_hold', label: 'Feel stressed but hold existing funds', score: 40, subtext: 'Uncomfortable with paper losses but patient.' },
      { id: 'panic_sell', label: 'Sell everything immediately to prevent more loss', score: 5, subtext: 'Capital security is your highest emotional priority.' },
    ],
  },
  {
    id: 'experience',
    category: 'Domain Experience',
    title: 'What is your level of prior investment experience?',
    subtitle: 'Familiarity with volatility helps calibrate risk suitability.',
    weight: 0.15,
    options: [
      { id: 'direct_equity', label: 'Active stock investor / Mutual Fund veteran', score: 85, subtext: 'Experienced with market cycles and valuations.' },
      { id: 'fd_mf_only', label: 'Fixed Deposits, Gold & occasional SIPs', score: 50, subtext: 'Familiar with basic financial instruments.' },
      { id: 'crypto_fno', label: 'High-frequency trading / Crypto / F&O', score: 90, subtext: 'High appetite for volatile asset classes.' },
      { id: 'beginner_none', label: 'First-time investor (Zero prior experience)', score: 20, subtext: 'Looking for a guided, low-stress starting point.' },
    ],
  },
  {
    id: 'goal',
    category: 'Primary Objective',
    title: 'What is your single most important investment objective?',
    subtitle: 'Aligns your portfolio return targets with your life goals.',
    weight: 0.15,
    options: [
      { id: 'aggressive_wealth', label: 'Aggressive wealth multiplication & early retirement', score: 95, subtext: 'Maximizing returns over 10+ years with higher swings.' },
      { id: 'steady_growth', label: 'Steady wealth accumulation beating inflation', score: 60, subtext: 'Aiming for 10-12% CAGR with moderate safety nets.' },
      { id: 'wealth_preservation', label: 'Capital safety & emergency protection', score: 15, subtext: 'Never losing principal is more important than extra return.' },
    ],
  },
];

/**
 * Calculates risk score and classifies profile
 * @param {Array<{ questionId: string, answerId: string }>} userAnswers
 * @returns {{ riskScore: number, riskProfile: 'Conservative'|'Balanced'|'Aggressive', summary: string, modelAllocation: object }}
 */
export const calculateRiskProfile = (userAnswers) => {
  if (!Array.isArray(userAnswers) || userAnswers.length === 0) {
    throw new Error('Answers array is required to calculate risk profile.');
  }

  let totalWeightedScore = 0;
  let totalWeight = 0;
  const processedAnswers = [];

  for (const question of QUIZ_QUESTIONS) {
    const matchedAnswer = userAnswers.find((a) => a.questionId === question.id);
    if (!matchedAnswer) {
      // Default to neutral middle option if skipped
      const middleOption = question.options[Math.floor(question.options.length / 2)];
      totalWeightedScore += middleOption.score * question.weight;
      totalWeight += question.weight;
      processedAnswers.push({
        questionId: question.id,
        answerId: middleOption.id,
        text: middleOption.label,
      });
      continue;
    }

    const option = question.options.find((opt) => opt.id === matchedAnswer.answerId);
    if (!option) {
      throw new Error(`Invalid answerId "${matchedAnswer.answerId}" for question "${question.id}"`);
    }

    totalWeightedScore += option.score * question.weight;
    totalWeight += question.weight;
    processedAnswers.push({
      questionId: question.id,
      answerId: option.id,
      text: option.label,
    });
  }

  const normalizedScore = Math.round(totalWeightedScore / (totalWeight || 1));

  let riskProfile = 'Balanced';
  let summary = '';
  let modelAllocation = { equity: 50, debt: 40, gold: 10 };
  let expectedReturnRate = 0.10; // 10% annual return for goal math in Feature 4

  if (normalizedScore <= RISK_THRESHOLDS.CONSERVATIVE_MAX) {
    riskProfile = 'Conservative';
    expectedReturnRate = 0.07; // 7%
    modelAllocation = { equity: 20, debt: 70, gold: 10 };
    summary =
      'You prioritize capital security and peace of mind over high volatility. Your ideal model portfolio emphasizes high-quality fixed income, liquid debt funds, and a small equity allocation to outpace inflation safely.';
  } else if (normalizedScore <= RISK_THRESHOLDS.BALANCED_MAX) {
    riskProfile = 'Balanced';
    expectedReturnRate = 0.10; // 10%
    modelAllocation = { equity: 55, debt: 35, gold: 10 };
    summary =
      'You strike a healthy balance between wealth growth and capital downside protection. You are comfortable with moderate market fluctuations in exchange for steady inflation-beating long-term returns.';
  } else {
    riskProfile = 'Aggressive';
    expectedReturnRate = 0.13; // 13%
    modelAllocation = { equity: 80, debt: 15, gold: 5 };
    summary =
      'You have a long time horizon and high emotional resilience against market drawdowns. You focus on maximum long-term capital compounding through diversified equity, large & mid-cap funds, and active growth assets.';
  }

  return {
    riskScore: normalizedScore,
    riskProfile,
    expectedReturnRate,
    summary,
    modelAllocation,
    processedAnswers,
  };
};
