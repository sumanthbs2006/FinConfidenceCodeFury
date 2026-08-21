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
 * Clean, Human-Friendly Executive Summary (No confusing symbols, clear spacing & emojis)
 */
const generateHeuristicInsight = (context) => {
  const { portfolio, profile, cashFlow, goals } = context;

  const netWorthStr = `₹${(portfolio.totalNetWorth || 0).toLocaleString('en-IN')}`;
  const investedStr = `₹${(portfolio.totalInvested || 0).toLocaleString('en-IN')}`;
  const pnlSign = portfolio.totalGainLoss >= 0 ? '+' : '';
  const pnlStr = `${pnlSign}₹${(portfolio.totalGainLoss || 0).toLocaleString('en-IN')} (${pnlSign}${portfolio.totalGainPercent}%)`;

  let riskText = '';
  if (portfolio.mismatch) {
    riskText = `⚠️ Risk Alert: ${portfolio.mismatchMessage}`;
  } else {
    riskText = `✅ Risk Alignment: Your current mix of ${portfolio.equityPercent}% Equity, ${portfolio.debtPercent}% Debt, and ${portfolio.goldPercent}% Gold matches your ${profile.riskProfile || 'Balanced'} risk profile nicely.`;
  }

  let goalText = '';
  if (goals.totalGoals > 0) {
    if (goals.surplusAfterSips >= 0) {
      goalText = `🎯 Goal Status: You have ${goals.totalGoals} active goals needing ₹${goals.totalCommittedGoalSip.toLocaleString('en-IN')} per month. Your monthly savings surplus of ₹${cashFlow.avgMonthlySurplus.toLocaleString('en-IN')} easily covers this with ₹${goals.surplusAfterSips.toLocaleString('en-IN')} to spare.`;
    } else {
      goalText = `⚠️ Goal Shortfall: Your goals require ₹${goals.totalCommittedGoalSip.toLocaleString('en-IN')} per month, but your savings surplus is ₹${cashFlow.avgMonthlySurplus.toLocaleString('en-IN')}. You have a monthly shortfall of ₹${Math.abs(goals.surplusAfterSips).toLocaleString('en-IN')}.`;
    }
  } else {
    goalText = `🎯 Goals: You have not set any goals yet. Setting a goal in the Goals tab will help you track future milestones like retirement or buying a home.`;
  }

  return `📊 Portfolio Overview

Your total wealth is ${netWorthStr} compared to your invested amount of ${investedStr}. Your overall return is ${pnlStr}.

🛡️ Asset Breakdown
• Stocks & Equity Funds: ${portfolio.equityPercent}%
• Debt & Fixed Income: ${portfolio.debtPercent}%
• Gold & Commodities: ${portfolio.goldPercent}%

${riskText}

💰 Monthly Cash Flow
• Average Monthly Income: ₹${cashFlow.avgMonthlyInflow.toLocaleString('en-IN')}
• Average Monthly Spending: ₹${cashFlow.avgMonthlyOutflow.toLocaleString('en-IN')}
• Net Monthly Savings: ₹${cashFlow.avgMonthlySurplus.toLocaleString('en-IN')}

${goalText}

💡 3 Simple Next Steps
1. Rebalance gains from fast-growing stocks into safer debt or gold funds.
2. Automate your monthly SIP auto-debit right after payday.
3. Keep at least 6 months of living expenses in an emergency fund.`;
};

/**
 * Intelligent Grounded Financial Assistant Engine in Simple Plain Language
 */
const generateIntelligentFinancialAnswer = (question, financialContext) => {
  const q = question.toLowerCase();
  const { portfolio, cashFlow, goals, profile } = financialContext;
  const userProfile = profile.riskProfile || 'Balanced';

  // Extract numerical amount from question
  const amountMatch = question.match(/₹?\s*(\d+[\d,]*(\.\d+)?)\s*(k|lakh|thousand|rupees|rs)?/i);
  let parsedAmount = null;
  if (amountMatch) {
    let num = parseFloat(amountMatch[1].replace(/,/g, ''));
    const unit = (amountMatch[3] || '').toLowerCase();
    if (unit === 'k' || unit === 'thousand') num *= 1000;
    if (unit === 'lakh') num *= 100000;
    parsedAmount = num;
  }

  // 1. Stock / Mutual Fund / "I have ₹2000, which stock to invest"
  if (
    q.includes('stock') ||
    q.includes('mutual fund') ||
    q.includes('invest on') ||
    q.includes('invest in') ||
    q.includes('which share') ||
    q.includes('where should i invest') ||
    q.includes('where to invest')
  ) {
    const amtStr = parsedAmount ? `₹${parsedAmount.toLocaleString('en-IN')}` : 'your money';

    if (parsedAmount && parsedAmount <= 5000) {
      return `💡 How to invest ${amtStr} (${userProfile} Profile)

If you have ${amtStr}, putting all of it into just 1 single stock is risky because if that one company drops, you lose money. Here are the best ways to grow it:

Option 1: Low-Cost Nifty 50 Index Fund (Best Choice ⭐)
Instead of picking 1 company, a Nifty 50 Index Fund (like UTI Nifty 50 or Navi Nifty 50) invests your ${amtStr} across India's top 50 biggest companies (Tata, Reliance, HDFC, Infosys, ITC). You can start with as little as ₹500.

Option 2: Flexi Cap Fund
Funds like Parag Parikh Flexi Cap give you ready-made diversification managed by experts.

Option 3: Quality Large-Cap Stocks (If you want direct shares)
If you specifically want individual shares under ${amtStr}:
• Tata Motors (around ₹1,085 per share)
• HDFC Bank (around ₹1,640 per share)
• Infosys (around ₹1,875 per share)

📌 Tip: Starting a regular monthly SIP of ${amtStr} at 12% annual return can grow into over ₹20 Lakhs in 15 years!`;
    }

    return `💡 Investment Strategy for ${amtStr} (${userProfile} Profile)

Based on your ${userProfile} risk profile, here is a balanced way to split ${amtStr}:

1. Core Growth (70%): Invest in a broad Nifty 50 Index Fund or Flexi Cap Mutual Fund for steady long-term compounding.
2. Individual Leaders (20%): Bluechip companies like Reliance, Tata Motors, or ICICI Bank.
3. Safety Buffer (10%): Liquid funds or Sovereign Gold Bonds (SGB) to protect against market drops.

You can try adding these holdings in the Wealth Office to see your simulated growth!`;
  }

  // 2. SIP Increase & Affordability Query
  if (q.includes('afford') || q.includes('increase') || q.includes('sip') || q.includes('monthly')) {
    const isZeroData = cashFlow.avgMonthlyInflow === 0 && cashFlow.avgMonthlyOutflow === 0;
    const requestedSip = parsedAmount || 5000;
    const sipStr = `₹${requestedSip.toLocaleString('en-IN')}`;

    if (isZeroData) {
      return `📈 SIP Affordability Check

You have not added your monthly income and expenses yet, but here is a simple guideline:

Follow the 50-30-20 Rule:
• 50% for Needs (Rent, food, bills)
• 30% for Wants (Dining, shopping, movies)
• 20% for Savings & Investments (SIPs)

To comfortably afford a ${sipStr} monthly SIP, you ideally need a monthly salary of ₹25,000 or more with at least ${sipStr} left over after your living expenses.

👉 Tip: You can click "Load Realistic Indian Portfolio" on the dashboard to test with simulated salary and expense data!`;
    }

    const surplus = cashFlow.avgMonthlySurplus;
    const committedSips = goals.totalCommittedGoalSip;
    const remainingBuffer = surplus - committedSips;
    const canAfford = remainingBuffer >= requestedSip;

    if (canAfford) {
      return `✅ Yes, you can afford to increase your SIP by ${sipStr} per month!

Here is your cash flow breakdown:
• Monthly Income: ₹${cashFlow.avgMonthlyInflow.toLocaleString('en-IN')}
• Monthly Expenses: ₹${cashFlow.avgMonthlyOutflow.toLocaleString('en-IN')}
• Monthly Savings Surplus: ₹${surplus.toLocaleString('en-IN')}
• Already Committed to Goals: ₹${committedSips.toLocaleString('en-IN')} per month
• Free Uncommitted Cash: ₹${remainingBuffer.toLocaleString('en-IN')}

After adding ${sipStr}, you will still have a safe monthly buffer of ₹${(remainingBuffer - requestedSip).toLocaleString('en-IN')}.`;
    } else {
      return `⚠️ Be Careful: Increasing your SIP by ${sipStr} might strain your monthly budget.

Here is why:
• Monthly Income: ₹${cashFlow.avgMonthlyInflow.toLocaleString('en-IN')}
• Monthly Expenses: ₹${cashFlow.avgMonthlyOutflow.toLocaleString('en-IN')}
• Total Monthly Surplus: ₹${surplus.toLocaleString('en-IN')}
• Already Committed to Goals: ₹${committedSips.toLocaleString('en-IN')} per month
• Remaining Free Cash: ₹${remainingBuffer.toLocaleString('en-IN')}

Adding ${sipStr} would leave you with a monthly deficit of ₹${Math.abs(remainingBuffer - requestedSip).toLocaleString('en-IN')}. 

💡 Solution: Check your Spend Analysis tab to cut down on non-essential spending (like dining or shopping) before increasing your SIP.`;
    }
  }

  // 3. Risk & Safety Queries
  if (q.includes('risk') || q.includes('safe') || q.includes('aggressive') || q.includes('balanced') || q.includes('conservative')) {
    const { equityPercent, debtPercent, goldPercent, mismatchMessage } = portfolio;
    return `🛡️ Risk & Safety Analysis

Your Risk Profile: ${userProfile}

Your Asset Split:
• Equity & Stocks: ${equityPercent}%
• Debt & Fixed Income: ${debtPercent}%
• Gold: ${goldPercent}%

${
  portfolio.mismatch
    ? `⚠️ Alert: ${mismatchMessage}. Your portfolio has higher risk than what you are comfortable with. You may want to move some stock profits into debt or gold funds.`
    : `✅ Good News: Your investments match your risk tolerance nicely, balancing growth with safety.`
}`;
  }

  // 4. General Advice
  return `🧭 Financial Summary & Next Steps

• Total Net Worth: ₹${(portfolio.totalNetWorth || 0).toLocaleString('en-IN')}
• Risk Profile: ${userProfile}
• Monthly Savings: ₹${(cashFlow.avgMonthlySurplus || 0).toLocaleString('en-IN')}

Helpful Tips:
1. Set a clear goal in the Goals tab (like retirement or emergency fund).
2. Invest regularly through monthly SIPs rather than trying to time the market.
3. Keep 6 months of expenses in a liquid fund for emergencies.`;
};

/**
 * Generates comprehensive AI insights via Claude Messages API (or Grounded Heuristic)
 */
export const generateClaudeInsight = async (financialContext) => {
  const client = getAnthropicClient();

  if (!client) {
    return {
      text: generateHeuristicInsight(financialContext),
      source: 'heuristic-engine',
    };
  }

  try {
    const systemPrompt = getInsightSystemPrompt();
    const userPrompt = `Here is the user's verified financial snapshot:
\`\`\`json
${JSON.stringify(financialContext, null, 2)}
\`\`\`

Generate a clean, easy-to-read wealth report in plain language without messy symbols. Use clean spacing and emojis.`;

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
    return generateIntelligentFinancialAnswer(question, financialContext);
  }

  try {
    const systemPrompt = `${getInsightSystemPrompt()}

You are in interactive Q&A mode.
IMPORTANT FORMATTING RULE:
- Write in simple, clear, conversational language.
- DO NOT use dense markdown syntax like ### headers or asterisks around every word.
- Use natural paragraphs, bullet points (•), clean line breaks, and friendly emojis (💡, 📊, 🎯, ⚠️, ✅).
- Answer the user's exact question using their financial context:
\`\`\`json
${JSON.stringify(financialContext, null, 2)}
\`\`\``;

    const messages = [
      ...chatHistory.slice(-4).map((m) => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text,
      })),
      { role: 'user', content: question },
    ];

    const response = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 900,
      system: systemPrompt,
      messages,
    });

    const textContent = response.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('\n');

    return textContent || generateIntelligentFinancialAnswer(question, financialContext);
  } catch (error) {
    console.error(`[ClaudeClient] Chat error: ${error.message}`);
    return generateIntelligentFinancialAnswer(question, financialContext);
  }
};
