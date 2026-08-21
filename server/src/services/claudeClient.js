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
 * Heuristic fallback generator for Executive Summary Report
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
    riskSection = `✅ **Risk Alignment**: Your asset allocation (${portfolio.equityPercent}% Equity, ${portfolio.debtPercent}% Debt, ${portfolio.goldPercent}% Gold) aligns with your **${profile.riskProfile || 'Balanced'}** profile.`;
  }

  let goalSection = '';
  if (goals.totalGoals > 0) {
    if (goals.surplusAfterSips >= 0) {
      goalSection = `🎯 **Goal Health**: You have **${goals.totalGoals} active goals** requiring a combined SIP of **₹${goals.totalCommittedGoalSip.toLocaleString('en-IN')}/month**. Your average monthly savings surplus (**₹${cashFlow.avgMonthlySurplus.toLocaleString('en-IN')}**) comfortably covers this commitment with **₹${goals.surplusAfterSips.toLocaleString('en-IN')}** buffer left over.`;
    } else {
      goalSection = `⚠️ **Goal Health Warning**: Your active goals demand **₹${goals.totalCommittedGoalSip.toLocaleString('en-IN')}/month** in SIPs, but your current monthly surplus is **₹${cashFlow.avgMonthlySurplus.toLocaleString('en-IN')}**, creating a monthly shortfall of **₹${Math.abs(goals.surplusAfterSips).toLocaleString('en-IN')}**.`;
    }
  } else {
    goalSection = `🎯 **Goal Health**: You have not configured active financial goals yet. Head to the **Goals** tab to calibrate target milestones (e.g. Retirement, House, Emergency Fund).`;
  }

  return `### 📊 Executive Wealth Summary
Your total portfolio across mutual funds, equities, debt, and gold stands at **${netWorthStr}** against an invested principal of **${investedStr}**, reflecting total returns of **${pnlStr}**.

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
1. **Maintain Rebalancing Discipline**: Redirect high-performing equity profits periodically into debt/liquid funds to protect capital.
2. **Automate Goal SIPs**: Schedule auto-debit dates immediately following monthly salary credits.
3. **Emergency Fund Buffer**: Keep 6 months of living expenses in liquid debt funds or fixed deposits before taking high-risk bets.`;
};

/**
 * Intelligent Grounded Financial Assistant Engine
 */
const generateIntelligentFinancialAnswer = (question, financialContext) => {
  const q = question.toLowerCase();
  const { portfolio, cashFlow, goals, profile } = financialContext;
  const userProfile = profile.riskProfile || 'Balanced';

  // Extract any numerical rupee values from user question (e.g. "2000", "5000", "50k")
  const amountMatch = question.match(/₹?\s*(\d+[\d,]*(\.\d+)?)\s*(k|lakh|thousand|rupees|rs)?/i);
  let parsedAmount = null;
  if (amountMatch) {
    let num = parseFloat(amountMatch[1].replace(/,/g, ''));
    const unit = (amountMatch[3] || '').toLowerCase();
    if (unit === 'k' || unit === 'thousand') num *= 1000;
    if (unit === 'lakh') num *= 100000;
    parsedAmount = num;
  }

  // 1. Specific Stock / Mutual Fund / "Which stock to invest in with ₹X" Query
  if (
    q.includes('stock') ||
    q.includes('mutual fund') ||
    q.includes('invest on') ||
    q.includes('invest in') ||
    q.includes('which share') ||
    q.includes('where should i invest') ||
    q.includes('where to invest')
  ) {
    const amtStr = parsedAmount ? `₹${parsedAmount.toLocaleString('en-IN')}` : 'your capital';

    if (parsedAmount && parsedAmount <= 5000) {
      return `### 💡 How to Invest ${amtStr} Wisely (${userProfile} Profile)

With **${amtStr}**, picking individual stocks carries high company-specific risk (e.g., buying just 1 single stock exposes all your capital to one company's bad quarter). Here is the highest-conviction strategy:

1. **Option A (Recommended): Low-Cost Nifty 50 Index Fund (SIP / Lumpsum)**
   - **Why**: An index fund like *UTI Nifty 50* or *Navi Nifty 50 Index Fund* spreads your ${amtStr} across India's top 50 companies (Reliance, HDFC Bank, TCS, Infosys, Tata Motors, L&T).
   - **Minimum Investment**: Starting at just **₹100 to ₹500**.
   - **Expected Return**: Historically 12% – 14% CAGR over 5+ years.

2. **Option B: Flexi-Cap Mutual Fund**
   - *Parag Parikh Flexi Cap Fund* or *HDFC Flexi Cap Fund* gives professional fund manager diversification across large, mid, and international caps.

3. **Option C: Direct Bluechip Equities (If you want direct shares)**
   - If you want direct equity ownership, look at established bluechips with prices under ${amtStr}:
     - **Tata Motors** (~₹1,085/share — Automotive & EV leader)
     - **HDFC Bank** (~₹1,640/share — India's largest private bank)
     - **Infosys** (~₹1,875/share — Global IT giant)

> ⚠️ **Anti-Hype Tip**: Avoid chasing penny stocks or social media tips. Consistent ₹${parsedAmount ? parsedAmount.toLocaleString('en-IN') : '2,000'}/month SIP compounding at 12% turns into **₹20 Lakhs in 15 years**!`;
    }

    return `### 💡 Investment Strategy for ${amtStr} (${userProfile} Profile)

Based on your calibrated **${userProfile}** risk tolerance:

1. **Core Portfolio (70%)**: Allocate to a broad-market **Nifty 50 Index Fund** or **Flexi Cap Fund** (e.g. Parag Parikh Flexi Cap).
2. **Growth / Equities (20%)**: Direct bluechip leaders (e.g. Reliance, Tata Motors, ICICI Bank, L&T) or Mid/Small Cap funds (e.g. Quant Small Cap).
3. **Safety / Debt Buffer (10%)**: Liquid funds or Sovereign Gold Bonds (SGB) to hedge market drawdowns.

> 📊 You can test this in the dashboard by adding a holding or calculating the compound trajectory in the **Goals** tab!`;
  }

  // 2. SIP Increase & Affordability Query
  if (q.includes('afford') || q.includes('increase') || q.includes('sip') || q.includes('monthly')) {
    const isZeroData = cashFlow.avgMonthlyInflow === 0 && cashFlow.avgMonthlyOutflow === 0;

    if (isZeroData) {
      const sipAmt = parsedAmount ? `₹${parsedAmount.toLocaleString('en-IN')}` : '₹5,000';
      return `### 📈 SIP Affordability Analysis

You haven't imported monthly transaction cash flows yet, but here is the standard **50-30-20 Wealth Rule** for affordability:

- **Needs (50%)**: Rent, groceries, bills.
- **Wants (30%)**: Dining, travel, entertainment.
- **Investments & Savings (20%)**: Long-term SIPs.

To comfortably afford a **${sipAmt}/month SIP**, you should have a net monthly savings surplus of at least ${sipAmt} after fixed living expenses. 

👉 **Action**: Head over to the **Spend Analysis** tab or **Wealth Office** to upload your transactions or click **"Load Realistic Indian Portfolio"** to see dynamic surplus calculations in action!`;
    }

    const surplus = cashFlow.avgMonthlySurplus;
    const isAffordable = parsedAmount ? surplus >= parsedAmount : surplus > 0;

    return `### 💰 Monthly SIP Feasibility Check

- **Average Monthly Income**: ₹${cashFlow.avgMonthlyInflow.toLocaleString('en-IN')}
- **Average Monthly Spend**: ₹${cashFlow.avgMonthlyOutflow.toLocaleString('en-IN')}
- **Current Monthly Free Surplus**: **₹${surplus.toLocaleString('en-IN')}**
- **Committed Goal SIPs**: ₹${goals.totalCommittedGoalSip.toLocaleString('en-IN')}/mo across ${goals.totalGoals} active goals.
- **Uncommitted Free Buffer**: **₹${goals.surplusAfterSips.toLocaleString('en-IN')}**

${
  isAffordable
    ? `✅ **Yes, you can comfortably afford this commitment!** Your current monthly surplus of ₹${surplus.toLocaleString('en-IN')} has enough breathing room to support this without stressing your living budget.`
    : `⚠️ **Caution**: Your current recorded surplus (₹${surplus.toLocaleString('en-IN')}) would be strained by this increase. Consider reviewing your top spend categories in **Spend Analysis** to optimize non-essential expenses first.`
}`;
  }

  // 3. Risk Profile & Asset Allocation Query
  if (q.includes('risk') || q.includes('safe') || q.includes('aggressive') || q.includes('balanced') || q.includes('conservative')) {
    const { equityPercent, debtPercent, goldPercent, mismatchMessage } = portfolio;
    return `### 🛡️ Risk & Allocation Assessment

- **Calibrated Profile**: **${userProfile}**
- **Current Asset Breakdown**:
  - **Equity & Direct Stocks**: ${equityPercent}%
  - **Debt & Fixed Income**: ${debtPercent}%
  - **Gold & Commodities**: ${goldPercent}%

${
  portfolio.mismatch
    ? `⚠️ **Action Required**: ${mismatchMessage}. Your portfolio is exposed to higher volatility than your comfort level. Consider trimming high-beta equities and allocating toward short-term debt or liquid funds.`
    : `✅ **Healthy Calibration**: Your asset mix matches your stated risk tolerance, balancing wealth creation with downside protection.`
}`;
  }

  // 4. General Wealth & Tax / Emergency Fund Query
  return `### 🧭 Financial Health & Strategy Guidance

- **Current Net Worth**: ₹${(portfolio.totalNetWorth || 0).toLocaleString('en-IN')}
- **Risk Tolerance**: **${userProfile}**
- **Monthly Savings Buffer**: ₹${(cashFlow.avgMonthlySurplus || 0).toLocaleString('en-IN')}

**3 Recommended Next Steps**:
1. **Set Tangible Goals**: Use the **Goals & SIPs** calculator to compute exact future value requirements for Retirement, House Purchase, or Children's Education.
2. **Maintain a 6-Month Emergency Buffer**: Keep ~6 months of living expenses in liquid debt funds or fixed deposits.
3. **Diversify via Index & Flexi Cap Funds**: Prioritize broad market index funds over speculative tips for sustainable wealth building.`;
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

Generate a comprehensive, structured, plain-language wealth intelligence insight report following the system guidelines.`;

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

You are now in interactive Q&A mode with the user.
Answer the user's specific question concisely, empathetically, and strictly grounded in their financial context:
\`\`\`json
${JSON.stringify(financialContext, null, 2)}
\`\`\`

If the user asks questions about specific amounts (e.g. ₹2000, ₹5000), stock recommendations, or SIP feasibility, provide concrete, actionable Indian investment advice (Nifty 50 Index funds, Flexi Cap, Bluechips, Debt buffer) calibrated to their risk profile.`;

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
