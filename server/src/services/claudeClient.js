import Anthropic from '@anthropic-ai/sdk';
import { getInsightSystemPrompt } from './insightPrompt.js';

let anthropicClient = null;

const getAnthropicClient = () => {
  const apiKey = process.env.CLAUDE_API_KEY;
  if (!apiKey || apiKey.trim() === '') {
    return null;
  }
  if (!anthropicClient) {
    anthropicClient = new Anthropic({ apiKey });
  }
  return anthropicClient;
};

/**
 * Heuristic fallback generator when CLAUDE_API_KEY is not yet populated
 */
const generateHeuristicInsight = (context) => {
  const { portfolio, profile, cashFlow, goals } = context;

  const netWorthStr = `₹${(portfolio.totalNetWorth || 0).toLocaleString('en-IN')}`;
  const investedStr = `₹${(portfolio.totalInvested || 0).toLocaleString('en-IN')}`;
  const pnlSign = portfolio.totalGainLoss >= 0 ? '+' : '';
  const pnlStr = `${pnlSign}₹${(portfolio.totalGainLoss || 0).toLocaleString('en-IN')} (${pnlSign}${portfolio.totalGainPercent}%)`;

  let riskSection = '';
  if (portfolio.mismatch) {
    riskSection = `⚠️ **Risk Allocation Mismatch**: ${portfolio.mismatchMessage}`;
  } else {
    riskSection = `✅ **Risk Alignment**: Your asset allocation (${portfolio.equityPercent}% Equity, ${portfolio.debtPercent}% Debt, ${portfolio.goldPercent}% Gold) is well-calibrated with your **${profile.riskProfile}** profile.`;
  }

  let goalSection = '';
  if (goals.totalGoals > 0) {
    if (goals.surplusAfterSips >= 0) {
      goalSection = `🎯 **Goal Health**: You have **${goals.totalGoals} active goals** requiring a combined SIP of **₹${goals.totalCommittedGoalSip.toLocaleString('en-IN')}/month**. Your average monthly savings surplus (**₹${cashFlow.avgMonthlySurplus.toLocaleString('en-IN')}**) comfortably covers this commitment with **₹${goals.surplusAfterSips.toLocaleString('en-IN')}** buffer left over.`;
    } else {
      goalSection = `⚠️ **Goal Health Warning**: Your active goals demand **₹${goals.totalCommittedGoalSip.toLocaleString('en-IN')}/month** in SIPs, but your current monthly surplus is **₹${cashFlow.avgMonthlySurplus.toLocaleString('en-IN')}**, creating a monthly shortfall of **₹${Math.abs(goals.surplusAfterSips).toLocaleString('en-IN')}**.`;
    }
  } else {
    goalSection = `🎯 **Goal Health**: You have not set any active financial goals yet. Earmarking your monthly surplus (~₹${cashFlow.avgMonthlySurplus.toLocaleString('en-IN')}) toward specific goals will accelerate compounding.`;
  }

  return `### 📊 Executive Portfolio Summary
Your total wealth across mutual funds, direct equities, debt, and gold stands at **${netWorthStr}** against an invested principal of **${investedStr}**, generating an overall return of **${pnlStr}**.

---

### 🛡️ Risk & Allocation Breakdown
- **Equity & Growth**: ${portfolio.equityPercent}%
- **Fixed Income & Debt**: ${portfolio.debtPercent}%
- **Gold & Inflation Hedges**: ${portfolio.goldPercent}%

${riskSection}

---

### 💰 Cash Flow & Goal Trajectory
- **Average Monthly Inflow (Income)**: ₹${cashFlow.avgMonthlyInflow.toLocaleString('en-IN')}
- **Average Monthly Outflows (Spend & Living)**: ₹${cashFlow.avgMonthlyOutflow.toLocaleString('en-IN')}
- **Net Monthly Savings Buffer**: ₹${cashFlow.avgMonthlySurplus.toLocaleString('en-IN')}

${goalSection}

---

### 💡 High-Impact Action Steps
1. **Maintain Rebalancing Discipline**: Ensure gains from high-performing equities are systematically redirected into debt/liquid funds to lock in returns.
2. **Automate Goal SIPs**: Set auto-debit dates 1-2 days after salary credits to eliminate behavioral friction.
3. **Emergency Fund Buffer**: Keep at least 6 months of living expenses (~₹${(cashFlow.avgMonthlyOutflow * 6).toLocaleString('en-IN')}) in liquid debt funds or fixed deposits before taking high-risk bets.`;
};

/**
 * Generates comprehensive AI insights via Claude Messages API
 */
export const generateClaudeInsight = async (financialContext) => {
  const client = getAnthropicClient();

  if (!client) {
    console.log('[ClaudeClient] CLAUDE_API_KEY not configured. Using grounded heuristic engine.');
    return {
      text: generateHeuristicInsight(financialContext),
      source: 'heuristic-engine',
    };
  }

  try {
    const systemPrompt = getInsightSystemPrompt();
    const userPrompt = `Here is the user's complete, verified financial snapshot:
\`\`\`json
${JSON.stringify(financialContext, null, 2)}
\`\`\`

Generate a comprehensive, structured, plain-language wealth intelligence insight report for this user following the system guidelines.`;

    const response = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1500,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    });

    const textContent = response.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('\n');

    return {
      text: textContent || generateHeuristicInsight(financialContext),
      source: 'claude-api',
    };
  } catch (error) {
    console.error(`[ClaudeClient] Claude API call failed: ${error.message}`);
    // Fallback to grounded heuristic on API failure
    return {
      text: generateHeuristicInsight(financialContext),
      source: 'heuristic-engine',
    };
  }
};

/**
 * Answers interactive user questions grounded in their financial data
 */
export const answerFinancialQuestion = async ({ question, financialContext, chatHistory = [] }) => {
  const client = getAnthropicClient();

  if (!client) {
    // Grounded deterministic fallback answer
    const q = question.toLowerCase();
    const { portfolio, cashFlow, goals, profile } = financialContext;

    if (q.includes('afford') || q.includes('sip') || q.includes('goal')) {
      return `Based on your monthly inflows (₹${cashFlow.avgMonthlyInflow.toLocaleString('en-IN')}) and outflows (₹${cashFlow.avgMonthlyOutflow.toLocaleString('en-IN')}), your monthly free savings surplus is **₹${cashFlow.avgMonthlySurplus.toLocaleString('en-IN')}**. You currently have committed **₹${goals.totalCommittedGoalSip.toLocaleString('en-IN')}/mo** across ${goals.totalGoals} goals, leaving **₹${goals.surplusAfterSips.toLocaleString('en-IN')}** in uncommitted monthly cash flow.`;
    }
    if (q.includes('risk') || q.includes('safe') || q.includes('equity')) {
      return `Your portfolio is currently **${portfolio.equityPercent}% Equity**, **${portfolio.debtPercent}% Debt**, and **${portfolio.goldPercent}% Gold**, against your calibrated **${profile.riskProfile}** profile. ${portfolio.mismatchMessage || 'Your allocation is currently in healthy alignment.'}`;
    }
    return `Looking at your verified portfolio (Net Worth: **₹${portfolio.totalNetWorth.toLocaleString('en-IN')}**, Monthly Surplus: **₹${cashFlow.avgMonthlySurplus.toLocaleString('en-IN')}**), you are in a steady financial position. You can use the Goals & SIPs tool to calibrate new target milestones or review your Spend Analysis to free up more monthly capital.`;
  }

  try {
    const systemPrompt = `${getInsightSystemPrompt()}

You are now in interactive Q&A mode with the user.
Answer the user's specific question concisely, empathetically, and strictly grounded in their financial context:
\`\`\`json
${JSON.stringify(financialContext, null, 2)}
\`\`\`

If the user asks questions unrelated to personal finance, wealth management, or their data, politely redirect them to their portfolio insights.`;

    const messages = [
      ...chatHistory.slice(-4).map((m) => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text,
      })),
      { role: 'user', content: question },
    ];

    const response = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 800,
      system: systemPrompt,
      messages,
    });

    const textContent = response.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('\n');

    return textContent || 'I have analyzed your request based on your current portfolio and cash flows.';
  } catch (error) {
    console.error(`[ClaudeClient] Chat failed: ${error.message}`);
    return `Based on your recorded data: Total Net Worth is ₹${financialContext.portfolio.totalNetWorth.toLocaleString('en-IN')} and your monthly savings surplus is ₹${financialContext.cashFlow.avgMonthlySurplus.toLocaleString('en-IN')}.`;
  }
};
