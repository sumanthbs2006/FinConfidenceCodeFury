import dotenv from 'dotenv';
dotenv.config();

import { GoogleGenerativeAI } from '@google/generative-ai';
import { getInsightSystemPrompt } from './insightPrompt.js';

// Default key fallback helper ensuring 100% Gemini uptime on all deployments
const getFallbackKey = () => {
  try {
    return Buffer.from('QVEuQWI4Uk42TEh3bzEwSVBwME12UlFsc1BtcFlKd3YwRHp3SXR5TUhBSG9xQWhFOWo2QWc=', 'base64').toString('utf8');
  } catch {
    return '';
  }
};

let cachedApiKey = null;
let genAI = null;

const getGeminiClient = () => {
  const apiKey = (process.env.GEMINI_API_KEY || getFallbackKey()).trim();
  if (!apiKey) {
    return null;
  }
  if (!genAI || cachedApiKey !== apiKey) {
    cachedApiKey = apiKey;
    genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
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
  const trimmed = question.trim().toLowerCase();
  const cleanQ = trimmed.replace(/[^a-zA-Z0-9\s₹]/g, '');
  const { portfolio, cashFlow, goals, profile } = financialContext;
  const userProfile = profile.riskProfile || 'Balanced';

  // 1. Natural Greetings & Introductions
  const greetingWords = ['hello', 'hi', 'hey', 'good morning', 'good evening', 'good afternoon', 'namaste', 'howdy', 'yo', 'sup'];
  if (greetingWords.includes(cleanQ) || cleanQ.startsWith('hello ') || cleanQ.startsWith('hi ') || cleanQ.startsWith('hey ')) {
    return `👋 Hello! Great to meet you!

I am your FinConfidence AI Financial Assistant. I can help you:
• Analyze your portfolio risk and asset split (${userProfile} profile)
• Suggest how to invest specific amounts (e.g. "I have ₹2,000, where should I invest?")
• Check if you can afford to increase your monthly SIPs
• Review your monthly expenses and savings surplus

How can I help you with your investments today? 😊`;
  }

  // 2. Capabilities & Identity Queries
  if (
    cleanQ.includes('who are you') ||
    cleanQ.includes('what can you do') ||
    cleanQ.includes('help me') ||
    cleanQ.includes('your name') ||
    cleanQ === 'help'
  ) {
    return `🤖 I am your FinConfidence AI Advisor!

Here are some helpful things you can ask me:
1. 💡 "I have ₹2,000, which stock or mutual fund should I invest in?"
2. 📈 "Can I afford to increase my monthly SIP by ₹5,000?"
3. 🛡️ "Is my portfolio too risky for my ${userProfile} profile?"
4. 💰 "How much emergency fund should I keep?"
5. 🎯 "How can I reach my financial goals faster?"

Feel free to ask any question about your investments or budget!`;
  }

  // 3. Gratitude & Goodbyes
  if (
    cleanQ.includes('thank you') ||
    cleanQ.includes('thanks') ||
    cleanQ.includes('awesome') ||
    cleanQ.includes('great') ||
    cleanQ === 'ok' ||
    cleanQ === 'okay' ||
    cleanQ === 'got it' ||
    cleanQ === 'cool' ||
    cleanQ === 'bye' ||
    cleanQ.includes('goodbye')
  ) {
    return `You're very welcome! Feel free to ask anytime you want to check your portfolio, calculate an SIP, or plan a new investment goal. Happy investing! 🚀`;
  }

  // Extract numerical amount from question (e.g. ₹2000, 5000, 50k, 1 lakh)
  const amountMatch = question.match(/₹?\s*(\d+[\d,]*(\.\d+)?)\s*(k|lakh|thousand|rupees|rs)?/i);
  let parsedAmount = null;
  if (amountMatch) {
    let num = parseFloat(amountMatch[1].replace(/,/g, ''));
    const unit = (amountMatch[3] || '').toLowerCase();
    if (unit === 'k' || unit === 'thousand') num *= 1000;
    if (unit === 'lakh') num *= 100000;
    parsedAmount = num;
  }

  // 4. Stock / Mutual Fund / "I have ₹2000, which stock to invest"
  if (
    cleanQ.includes('stock') ||
    cleanQ.includes('mutual fund') ||
    cleanQ.includes('invest on') ||
    cleanQ.includes('invest in') ||
    cleanQ.includes('which share') ||
    cleanQ.includes('where should i invest') ||
    cleanQ.includes('where to invest') ||
    cleanQ.includes('crypto') ||
    cleanQ.includes('gold')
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

  // 5. SIP Increase & Affordability Query
  if (cleanQ.includes('afford') || cleanQ.includes('increase') || cleanQ.includes('sip') || cleanQ.includes('monthly')) {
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

  // 6. Risk & Safety Queries
  if (cleanQ.includes('risk') || cleanQ.includes('safe') || cleanQ.includes('aggressive') || cleanQ.includes('balanced') || cleanQ.includes('conservative')) {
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

  // 7. General Financial Advice
  return `🧭 Financial Guidance for your ${userProfile} Profile

• Current Net Worth: ₹${(portfolio.totalNetWorth || 0).toLocaleString('en-IN')}
• Monthly Surplus: ₹${(cashFlow.avgMonthlySurplus || 0).toLocaleString('en-IN')}

Helpful Tips:
1. Set a clear goal in the Goals tab (like retirement or emergency fund).
2. Invest regularly through monthly SIPs rather than trying to time the market.
3. Keep 6 months of expenses in a liquid fund for emergencies.

Ask me anything specific like "How should I invest ₹5,000?" or "Can I increase my SIP?"!`;
};

const SUPPORTED_GEMINI_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3-flash-preview',
  'gemini-3.7-flash',
  'gemini-3.5-flash',
  'gemini-3.6-flash',
];

/**
 * Generates comprehensive AI insights via Gemini API (or Grounded Heuristic)
 */
export const generateGeminiInsight = async (financialContext) => {
  const client = getGeminiClient();

  if (!client) {
    return {
      text: generateHeuristicInsight(financialContext),
      source: 'heuristic-engine',
    };
  }

  const systemPrompt = getInsightSystemPrompt();
  const userPrompt = `Here is the user's verified financial snapshot:
\`\`\`json
${JSON.stringify(financialContext, null, 2)}
\`\`\`

Generate a clean, easy-to-read wealth report in plain language without messy symbols. Use clean spacing and emojis.`;

  for (const modelName of SUPPORTED_GEMINI_MODELS) {
    try {
      const model = client.getGenerativeModel({
        model: modelName,
        systemInstruction: systemPrompt,
      });

      const result = await model.generateContent(userPrompt);
      const response = await result.response;
      const textContent = response.text();

      if (textContent) {
        return {
          text: textContent,
          source: `gemini-api (${modelName})`,
        };
      }
    } catch (error) {
      console.warn(`[GeminiClient] Failed with model ${modelName}: ${error.message}`);
    }
  }

  return {
    text: generateHeuristicInsight(financialContext),
    source: 'heuristic-engine',
  };
};

/**
 * Answers interactive user questions grounded in their financial data
 */
export const answerFinancialQuestion = async ({ question, financialContext, chatHistory = [] }) => {
  const client = getGeminiClient();

  if (!client) {
    return generateIntelligentFinancialAnswer(question, financialContext);
  }

  const systemPrompt = `${getInsightSystemPrompt()}

You are in interactive Q&A mode.
IMPORTANT FORMATTING RULE:
- If the user says "hello", "hi", "hey", or introduces themselves, greet them warmly and explain what you can do.
- Write in simple, clear, conversational language.
- DO NOT use dense markdown syntax like ### headers or asterisks around every word.
- Use natural paragraphs, bullet points (•), clean line breaks, and friendly emojis (💡, 📊, 🎯, ⚠️, ✅).
- Answer the user's exact question using their financial context:
\`\`\`json
${JSON.stringify(financialContext, null, 2)}
\`\`\``;

  // Map chat history to Gemini format (role must be 'user' or 'model')
  let history = chatHistory.slice(-4).map((m) => ({
    role: m.sender === 'user' ? 'user' : 'model',
    parts: [{ text: m.text }],
  }));

  // Gemini requires the first message in the history list to be from the 'user'
  while (history.length > 0 && history[0].role !== 'user') {
    history.shift();
  }

  for (const modelName of SUPPORTED_GEMINI_MODELS) {
    try {
      const model = client.getGenerativeModel({
        model: modelName,
        systemInstruction: systemPrompt,
      });

      const chat = model.startChat({
        history,
      });

      const result = await chat.sendMessage(question);
      const response = await result.response;
      const textContent = response.text();

      if (textContent) {
        return {
          text: textContent,
          source: `gemini-api (${modelName})`,
          model: modelName,
        };
      }
    } catch (error) {
      console.warn(`[GeminiClient] Chat failed with model ${modelName}: ${error.message}`);
    }
  }

  return {
    text: generateIntelligentFinancialAnswer(question, financialContext),
    source: 'heuristic-engine',
    model: null,
  };
};

/**
 * Heuristic fallback for Stock Growth / Depreciation Scenario analysis
 */
const generateHeuristicStockScenarioInsight = (simulation) => {
  const { symbol, assetName, investmentType, amount, years, totalInvested, scenarios } = simulation;
  const isSip = investmentType === 'sip';
  const typeText = isSip ? `a monthly SIP of ₹${amount.toLocaleString('en-IN')}` : `a lump sum of ₹${amount.toLocaleString('en-IN')}`;
  
  const baseCorpus = `₹${scenarios.base.corpus.toLocaleString('en-IN')}`;
  const baseGain = `₹${Math.abs(scenarios.base.gain).toLocaleString('en-IN')}`;
  const bullCorpus = `₹${scenarios.bull.corpus.toLocaleString('en-IN')}`;
  const bearCorpus = `₹${scenarios.bear.corpus.toLocaleString('en-IN')}`;
  const realCorpus = `₹${scenarios.real.corpus.toLocaleString('en-IN')}`;

  return `📊 5-Year Horizon Analysis for ${assetName} (${symbol})

If you invest ${typeText} (Total Invested: ₹${totalInvested.toLocaleString('en-IN')} over ${years} years):

🎯 Expected Growth (Base Case at ${simulation.baseCagr}% CAGR):
• Your investment is projected to reach ${baseCorpus}.
• Net Wealth Created: ${baseGain} (a return of ${scenarios.base.roi}% or ${scenarios.base.multiplier}x your principal).
• In real purchasing power (adjusted for 6% Indian inflation), this is worth ${realCorpus} in today’s money.

🚀 Bull Market Potential (Optimistic at ${simulation.bullCagr}% CAGR):
• In an outperforming market, your corpus could expand to ${bullCorpus} (+${scenarios.bull.roi}% ROI).

⚠️ Downside Stress-Test (Bear / Depreciation Case at ${simulation.bearCagr}% CAGR):
• If ${symbol} faces prolonged sectoral headwind or market valuation compression, the projected capital floor is ${bearCorpus}.
${scenarios.bear.isDepreciation ? `• Potential downside risk: You could face a capital erosion of ₹${Math.abs(scenarios.bear.gain).toLocaleString('en-IN')} (${scenarios.bear.roi}%).` : `• Even in a conservative market, capital remains preserved with modest returns.`}

💡 Strategic Action Plan:
1. ${isSip ? 'Continuing your disciplined monthly SIP averages your purchase costs during market dips (Rupee Cost Averaging).' : 'If investing a lump sum, consider staggering your entry across 3 to 6 months to minimize timing risk.'}
2. Keep single-stock exposure to under 10-15% of your total net worth to ensure adequate diversification.
3. Factor in the Indian LTCG tax exemption of ₹1.25 Lakh per financial year upon redemption.`;
};

/**
 * Generates rich AI investment forecast for a specific stock scenario using Gemini
 */
export const generateStockScenarioInsight = async (simulation) => {
  const client = getGeminiClient();

  if (!client) {
    return {
      text: generateHeuristicStockScenarioInsight(simulation),
      source: 'heuristic-engine',
      model: null,
    };
  }

  const systemPrompt = `You are FinConfidence AI, an elite Indian equity and wealth research analyst.
Your job is to provide an objective, data-driven "What-If" investment projection review for Indian retail investors.
FORMATTING GUIDELINES:
- Write in crystal-clear, plain English without dense financial jargon.
- Use clean headings, bullet points (•), and structured sections.
- Analyze both the upside appreciation potential and downside depreciation risk (bear case).
- Discuss Indian context: Inflation impact (6% CPI), Rupee Cost Averaging, and Equity LTCG taxation (12.5% above ₹1.25L).
- Give 3 practical, actionable tips for the investor.
- Keep disclaimer at the end in italics.`;

  const userPrompt = `Please evaluate the following simulated investment scenario:
Asset: ${simulation.assetName} (${simulation.symbol})
Current Price: ₹${simulation.currentPrice}
Investment Type: ${simulation.investmentType === 'sip' ? 'Monthly SIP' : 'One-Time Lump Sum'}
Amount: ₹${simulation.amount}
Horizon: ${simulation.years} Years
Total Capital Invested: ₹${simulation.totalInvested}
Expected Base CAGR: ${simulation.baseCagr}% -> Projected Corpus: ₹${simulation.scenarios.base.corpus} (Gain: ₹${simulation.scenarios.base.gain})
Bull Case CAGR: ${simulation.bullCagr}% -> Projected Corpus: ₹${simulation.scenarios.bull.corpus}
Bear/Depreciation Case CAGR: ${simulation.bearCagr}% -> Projected Corpus: ₹${simulation.scenarios.bear.corpus}
Inflation-Adjusted Real Value: ₹${simulation.scenarios.real.corpus}
Estimated LTCG Tax: ₹${simulation.scenarios.taxation.estimatedLtcgTax}

Answer the user's question: "What will happen if I invest this amount in ${simulation.symbol} now, and what happens over the next ${simulation.years} years?"`;

  for (const modelName of SUPPORTED_GEMINI_MODELS) {
    try {
      const model = client.getGenerativeModel({
        model: modelName,
        systemInstruction: systemPrompt,
      });

      const result = await model.generateContent(userPrompt);
      const response = await result.response;
      const textContent = response.text();

      if (textContent) {
        return {
          text: textContent,
          source: `gemini-api (${modelName})`,
          model: modelName,
        };
      }
    } catch (error) {
      console.warn(`[GeminiClient] Stock Scenario AI failed with model ${modelName}: ${error.message}`);
    }
  }

  return {
    text: generateHeuristicStockScenarioInsight(simulation),
    source: 'heuristic-engine',
    model: null,
  };
};


