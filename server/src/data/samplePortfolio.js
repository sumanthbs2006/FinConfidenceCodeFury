/**
 * Realistic Indian Investment Portfolio & 6-Month Transaction Dataset
 * Balanced with real-world Market Gains and Losses / Underperformers.
 */

export const getSampleHoldings = (uid) => [
  {
    uid,
    type: 'equity_mf',
    name: 'UTI Nifty 50 Index Fund Direct-Growth',
    units: 1250,
    investedAmount: 150000,
    currentValue: 192000, // +₹42,000 (+28.0%) [GAIN]
    category: 'Large Cap',
    source: 'sample',
    addedAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000),
  },
  {
    uid,
    type: 'equity_mf',
    name: 'Parag Parikh Flexi Cap Fund Direct-Growth',
    units: 1800,
    investedAmount: 120000,
    currentValue: 158000, // +₹38,000 (+31.7%) [GAIN]
    category: 'Flexi Cap',
    source: 'sample',
    addedAt: new Date(Date.now() - 150 * 24 * 60 * 60 * 1000),
  },
  {
    uid,
    type: 'equity_mf',
    name: 'Quant Small Cap Fund Direct-Growth',
    units: 460,
    investedAmount: 80000,
    currentValue: 124000, // +₹44,000 (+55.0%) [GAIN]
    category: 'Small Cap',
    source: 'sample',
    addedAt: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000),
  },
  {
    uid,
    type: 'stock',
    name: 'Tata Motors Ltd',
    units: 70,
    investedAmount: 50000,
    currentValue: 74500, // +₹24,500 (+49.0%) [GAIN]
    category: 'Mid Cap',
    source: 'sample',
    addedAt: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000),
  },
  {
    uid,
    type: 'stock',
    name: 'HDFC Bank Ltd',
    units: 70,
    investedAmount: 110000,
    currentValue: 98500, // -₹11,500 (-10.5%) [LOSS - Banking consolidation]
    category: 'Large Cap',
    source: 'sample',
    addedAt: new Date(Date.now() - 160 * 24 * 60 * 60 * 1000),
  },
  {
    uid,
    type: 'stock',
    name: 'Infosys Ltd (INFY)',
    units: 45,
    investedAmount: 85000,
    currentValue: 76200, // -₹8,800 (-10.4%) [LOSS - IT sector slowdown]
    category: 'Large Cap',
    source: 'sample',
    addedAt: new Date(Date.now() - 140 * 24 * 60 * 60 * 1000),
  },
  {
    uid,
    type: 'stock',
    name: 'One97 Communications (PayTM)',
    units: 65,
    investedAmount: 45000,
    currentValue: 31800, // -₹13,200 (-29.3%) [LOSS - Fintech correction]
    category: 'Mid Cap',
    source: 'sample',
    addedAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
  },
  {
    uid,
    type: 'debt_mf',
    name: 'HDFC Short Term Debt Fund Direct-Growth',
    units: 2400,
    investedAmount: 120000,
    currentValue: 128400, // +₹8,400 (+7.0%) [GAIN]
    category: 'Debt',
    source: 'sample',
    addedAt: new Date(Date.now() - 210 * 24 * 60 * 60 * 1000),
  },
  {
    uid,
    type: 'debt_mf',
    name: 'ICICI Prudential Liquid Fund Direct-Growth',
    units: 250,
    investedAmount: 80000,
    currentValue: 83200, // +₹3,200 (+4.0%) [GAIN]
    category: 'Debt',
    source: 'sample',
    addedAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000),
  },
  {
    uid,
    type: 'gold',
    name: 'Nippon India ETF Gold BeES (SGB/Gold)',
    units: 1100,
    investedAmount: 60000,
    currentValue: 71400, // +₹11,400 (+19.0%) [GAIN]
    category: 'Gold',
    source: 'sample',
    addedAt: new Date(Date.now() - 190 * 24 * 60 * 60 * 1000),
  },
];

export const getSampleTransactions = (uid) => {
  const transactions = [];
  const now = new Date();

  // Generate 6 months of historical transactions
  for (let monthOffset = 5; monthOffset >= 0; monthOffset--) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - monthOffset, 1);

    // 1. Monthly Salary (Inflow)
    transactions.push({
      uid,
      date: new Date(monthDate.getFullYear(), monthDate.getMonth(), 1),
      description: 'Monthly Salary Credit - Tech Corp',
      amount: 110000,
      category: 'Income',
      source: 'sample',
    });

    // 2. House Rent (Outflow)
    transactions.push({
      uid,
      date: new Date(monthDate.getFullYear(), monthDate.getMonth(), 3),
      description: 'Rent Payment to Landlord',
      amount: -28000,
      category: 'Rent',
      source: 'sample',
    });

    // 3. Monthly Mutual Fund SIP (Outflow / Investment)
    transactions.push({
      uid,
      date: new Date(monthDate.getFullYear(), monthDate.getMonth(), 5),
      description: 'Mutual Fund SIP Auto-Debit (UTI + Parag Parikh)',
      amount: -25000,
      category: 'Investment SIP',
      source: 'sample',
    });

    // 4. Groceries & Supermarket (Outflow)
    transactions.push({
      uid,
      date: new Date(monthDate.getFullYear(), monthDate.getMonth(), 10),
      description: 'Blinkit & Nature Basket Groceries',
      amount: -12500,
      category: 'Groceries',
      source: 'sample',
    });

    // 5. Dining & Food Delivery (Outflow)
    transactions.push({
      uid,
      date: new Date(monthDate.getFullYear(), monthDate.getMonth(), 16),
      description: 'Swiggy / Zomato Dining & Orders',
      amount: -6800,
      category: 'Dining',
      source: 'sample',
    });

    // 6. Utility Bills & WiFi (Outflow)
    transactions.push({
      uid,
      date: new Date(monthDate.getFullYear(), monthDate.getMonth(), 20),
      description: 'Electricity & Broadband Bill',
      amount: -4200,
      category: 'Utilities',
      source: 'sample',
    });

    // 7. Entertainment & OTT Subscriptions (Outflow)
    transactions.push({
      uid,
      date: new Date(monthDate.getFullYear(), monthDate.getMonth(), 24),
      description: 'Netflix, Spotify & Movie Tickets',
      amount: -2400,
      category: 'Entertainment',
      source: 'sample',
    });

    // 8. Transport & Fuel (Outflow)
    transactions.push({
      uid,
      date: new Date(monthDate.getFullYear(), monthDate.getMonth(), 27),
      description: 'Uber Rides & Petrol Station',
      amount: -5100,
      category: 'Transport',
      source: 'sample',
    });
  }

  return transactions;
};
