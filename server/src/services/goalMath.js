/**
 * FinConfidence Goal Math Service
 * Pure mathematical functions for goal SIP calculations, compounding projections,
 * and trajectory analysis using standard Annuity / Future Value formulas.
 */

/**
 * Maps user risk profile string to assumed annual return rate benchmark
 * Conservative: 7% (0.07)
 * Balanced: 10% (0.10)
 * Aggressive: 13% (0.13)
 */
export const getReturnRateForProfile = (riskProfile) => {
  switch (riskProfile) {
    case 'Conservative':
      return 0.07;
    case 'Aggressive':
      return 0.13;
    case 'Balanced':
    default:
      return 0.10;
  }
};

/**
 * Computes difference in whole months between two dates
 */
export const getMonthsRemaining = (targetDate, fromDate = new Date()) => {
  const start = new Date(fromDate);
  const end = new Date(targetDate);

  let months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
  // If target day of month is in future, add fraction or at least 1 month minimum
  if (months <= 0) {
    months = 1;
  }
  return months;
};

/**
 * Calculates Required Monthly SIP to reach a target amount by target date
 *
 * Formula:
 * Let r = annualReturnRate / 12 (monthly rate)
 * Let n = months remaining
 * FV_existing = currentAllocated * (1 + r)^n
 * Remaining_Target = Math.max(0, targetAmount - FV_existing)
 *
 * If Remaining_Target <= 0, required SIP = 0
 * If r == 0: SIP = Remaining_Target / n
 * Else: SIP = Remaining_Target * r / ((1 + r) * ((1 + r)^n - 1)) [Annuity Due / Start-of-month SIP]
 *
 * @param {number} targetAmount - Target corpus in INR
 * @param {Date|string} targetDate - Target date to achieve goal
 * @param {number} currentAllocated - Existing savings earmarked for this goal (default: 0)
 * @param {number} annualReturnRate - Expected return (e.g. 0.10 for 10%)
 * @param {Date} fromDate - Starting date (default: now)
 * @returns {{ requiredMonthlySip: number, monthsRemaining: number, projectedFinalValue: number, totalPrincipalContribution: number, projectedWealthGain: number }}
 */
export const calculateRequiredMonthlySip = ({
  targetAmount,
  targetDate,
  currentAllocated = 0,
  annualReturnRate = 0.10,
  fromDate = new Date(),
}) => {
  const target = Number(targetAmount);
  const existing = Math.max(0, Number(currentAllocated) || 0);
  const months = getMonthsRemaining(targetDate, fromDate);
  const r = annualReturnRate / 12;

  // Future value of existing allocated capital after n months
  const fvExisting = existing * Math.pow(1 + r, months);

  // Remaining corpus to be accumulated via recurring monthly SIP
  const remainingTarget = Math.max(0, target - fvExisting);

  let requiredSip = 0;
  if (remainingTarget > 0) {
    if (r === 0) {
      requiredSip = remainingTarget / months;
    } else {
      // Annuity Due formula (SIP invested at start of every month):
      // FV = SIP * (1 + r) * ((1 + r)^n - 1) / r
      // SIP = (FV * r) / ((1 + r) * ((1 + r)^n - 1))
      const compoundingFactor = Math.pow(1 + r, months) - 1;
      requiredSip = (remainingTarget * r) / ((1 + r) * compoundingFactor);
    }
  }

  const roundedSip = Math.round(requiredSip);
  const totalPrincipalContribution = existing + roundedSip * months;
  const projectedFinalValue =
    fvExisting +
    (r === 0
      ? roundedSip * months
      : roundedSip * (1 + r) * ((Math.pow(1 + r, months) - 1) / r));

  return {
    requiredMonthlySip: roundedSip,
    monthsRemaining: months,
    yearsRemaining: Math.round((months / 12) * 10) / 10,
    projectedFinalValue: Math.round(projectedFinalValue),
    totalPrincipalContribution: Math.round(totalPrincipalContribution),
    projectedWealthGain: Math.max(0, Math.round(projectedFinalValue - totalPrincipalContribution)),
  };
};

/**
 * Projects month-by-month trajectory for visual charts
 */
export const projectGoalTrajectory = ({
  targetAmount,
  targetDate,
  currentAllocated = 0,
  requiredMonthlySip,
  annualReturnRate = 0.10,
  fromDate = new Date(),
}) => {
  const months = getMonthsRemaining(targetDate, fromDate);
  const r = annualReturnRate / 12;
  const trajectory = [];

  let currentVal = currentAllocated;
  let totalInvested = currentAllocated;

  for (let m = 0; m <= months; m++) {
    const date = new Date(fromDate);
    date.setMonth(date.getMonth() + m);

    trajectory.push({
      month: m,
      dateLabel: date.toLocaleDateString(undefined, { month: 'short', year: '2-digit' }),
      portfolioValue: Math.round(currentVal),
      investedAmount: Math.round(totalInvested),
      targetLine: Math.round((targetAmount / months) * m),
    });

    if (m < months) {
      currentVal = (currentVal + requiredMonthlySip) * (1 + r);
      totalInvested += requiredMonthlySip;
    }
  }

  return trajectory;
};
