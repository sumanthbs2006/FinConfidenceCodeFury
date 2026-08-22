/**
 * Comprehensive Indian Market Assets Database & Historical OHLC Candlestick Generator
 */

export const INDIAN_MARKET_ASSETS = [
  // INDICES
  {
    symbol: 'NIFTY 50',
    name: 'NSE Nifty 50 Index',
    category: 'Index',
    exchange: 'NSE',
    price: 24858.40,
    change: 0.52,
    dayHigh: 24910.00,
    dayLow: 24780.20,
    week52High: 25078.30,
    week52Low: 18837.85,
    peRatio: '22.8x',
    marketCap: '₹185 Lakh Cr',
    riskLevel: 'Moderate',
    cagr3y: '16.4%',
    description: 'The benchmark Indian stock market index representing the 50 largest companies listed on the National Stock Exchange.',
  },
  {
    symbol: 'SENSEX',
    name: 'BSE Sensex Index',
    category: 'Index',
    exchange: 'BSE',
    price: 81381.15,
    change: 0.48,
    dayHigh: 81520.00,
    dayLow: 81150.00,
    week52High: 82129.40,
    week52Low: 63583.05,
    peRatio: '23.4x',
    marketCap: '₹140 Lakh Cr',
    riskLevel: 'Moderate',
    cagr3y: '15.8%',
    description: 'The pulse of the Indian economy tracking 30 financially sound blue-chip companies on the Bombay Stock Exchange.',
  },
  {
    symbol: 'BANK NIFTY',
    name: 'Nifty Bank Index',
    category: 'Index',
    exchange: 'NSE',
    price: 51240.80,
    change: -0.22,
    dayHigh: 51480.00,
    dayLow: 51050.00,
    week52High: 53357.70,
    week52Low: 42105.40,
    peRatio: '15.6x',
    marketCap: '₹45 Lakh Cr',
    riskLevel: 'High',
    cagr3y: '14.2%',
    description: 'Index comprising the 12 most liquid and large capitalized Indian banking stocks.',
  },

  // EQUITIES
  {
    symbol: 'RELIANCE',
    name: 'Reliance Industries Ltd',
    category: 'Stock',
    subCategory: 'Large Cap • Energy & Retail',
    exchange: 'NSE',
    price: 2985.60,
    change: 1.15,
    dayHigh: 3010.00,
    dayLow: 2962.00,
    week52High: 3217.90,
    week52Low: 2221.05,
    peRatio: '28.4x',
    marketCap: '₹20.2 Lakh Cr',
    riskLevel: 'Moderate',
    cagr3y: '18.2%',
    description: 'India’s largest conglomerate spanning Oil-to-Chemicals, Jio Telecom, and Reliance Retail.',
  },
  {
    symbol: 'TATAMOTORS',
    name: 'Tata Motors Ltd',
    category: 'Stock',
    subCategory: 'Mid/Large Cap • Automobile & EV',
    exchange: 'NSE',
    price: 1084.50,
    change: 2.45,
    dayHigh: 1098.00,
    dayLow: 1065.00,
    week52High: 1179.05,
    week52Low: 593.50,
    peRatio: '11.8x',
    marketCap: '₹4.0 Lakh Cr',
    riskLevel: 'High',
    cagr3y: '42.6%',
    description: 'Global automobile manufacturer and leader in the Indian Passenger EV revolution alongside Jaguar Land Rover.',
  },
  {
    symbol: 'HDFCBANK',
    name: 'HDFC Bank Ltd',
    category: 'Stock',
    subCategory: 'Large Cap • Private Banking',
    exchange: 'NSE',
    price: 1642.10,
    change: -0.35,
    dayHigh: 1655.00,
    dayLow: 1634.00,
    week52High: 1794.00,
    week52Low: 1363.45,
    peRatio: '18.9x',
    marketCap: '₹12.5 Lakh Cr',
    riskLevel: 'Low-Moderate',
    cagr3y: '9.8%',
    description: 'India’s largest private sector lender known for robust balance sheet quality and retail dominance.',
  },
  {
    symbol: 'INFY',
    name: 'Infosys Ltd',
    category: 'Stock',
    subCategory: 'Large Cap • Information Technology',
    exchange: 'NSE',
    price: 1894.25,
    change: 0.85,
    dayHigh: 1912.00,
    dayLow: 1878.00,
    week52High: 1950.00,
    week52Low: 1358.35,
    peRatio: '29.2x',
    marketCap: '₹7.8 Lakh Cr',
    riskLevel: 'Moderate',
    cagr3y: '12.4%',
    description: 'Global leader in next-generation digital services, enterprise cloud transformation, and IT consulting.',
  },
  {
    symbol: 'TCS',
    name: 'Tata Consultancy Services',
    category: 'Stock',
    subCategory: 'Large Cap • IT Services',
    exchange: 'NSE',
    price: 4320.00,
    change: 0.62,
    dayHigh: 4350.00,
    dayLow: 4290.00,
    week52High: 4565.00,
    week52Low: 3311.00,
    peRatio: '32.1x',
    marketCap: '₹15.6 Lakh Cr',
    riskLevel: 'Low-Moderate',
    cagr3y: '14.8%',
    description: 'The crown jewel IT services provider of the Tata Group with world-class operating margins and shareholder return.',
  },
  {
    symbol: 'ZOMATO',
    name: 'Zomato Ltd (Eternal)',
    category: 'Stock',
    subCategory: 'Growth • Quick Commerce & Food Tech',
    exchange: 'NSE',
    price: 258.40,
    change: 3.12,
    dayHigh: 264.00,
    dayLow: 251.00,
    week52High: 280.90,
    week52Low: 88.30,
    peRatio: '115.0x',
    marketCap: '₹2.3 Lakh Cr',
    riskLevel: 'Very High',
    cagr3y: '68.5%',
    description: 'Dominant Indian food delivery and quick commerce network powered by Blinkit hyper-growth.',
  },

  // MUTUAL FUNDS
  {
    symbol: 'PPFCF',
    name: 'Parag Parikh Flexi Cap Fund Direct-Growth',
    category: 'Mutual Fund',
    subCategory: 'Equity • Flexi Cap',
    exchange: 'MF NAV',
    price: 78.42,
    change: 0.55,
    dayHigh: 78.42,
    dayLow: 77.90,
    week52High: 81.20,
    week52Low: 59.40,
    peRatio: 'AUM: ₹68,400 Cr',
    marketCap: 'Expense: 0.63%',
    riskLevel: 'Moderate',
    cagr3y: '22.8%',
    description: 'Top-rated value-oriented flexi-cap fund with international equity exposure (Alphabet, Microsoft) and cash buffer management.',
  },
  {
    symbol: 'QUANT_SC',
    name: 'Quant Small Cap Fund Direct-Growth',
    category: 'Mutual Fund',
    subCategory: 'Equity • Small Cap',
    exchange: 'MF NAV',
    price: 266.19,
    change: 1.85,
    dayHigh: 266.19,
    dayLow: 261.30,
    week52High: 285.40,
    week52Low: 172.10,
    peRatio: 'AUM: ₹24,100 Cr',
    marketCap: 'Expense: 0.77%',
    riskLevel: 'Very High',
    cagr3y: '34.2%',
    description: 'Dynamic momentum and quantitative algorithmic small-cap fund delivering market-leading alpha cycles.',
  },
  {
    symbol: 'HDFC_TOP100',
    name: 'HDFC Top 100 Fund Direct-Growth',
    category: 'Mutual Fund',
    subCategory: 'Equity • Large Cap',
    exchange: 'MF NAV',
    price: 1142.06,
    change: 0.32,
    dayHigh: 1142.06,
    dayLow: 1138.00,
    week52High: 1180.00,
    week52Low: 890.00,
    peRatio: 'AUM: ₹33,800 Cr',
    marketCap: 'Expense: 0.98%',
    riskLevel: 'Low-Moderate',
    cagr3y: '18.4%',
    description: 'Pioneering large-cap fund investing in the top 100 most stable industry leaders in India.',
  },

  // COMMODITIES & GOLD
  {
    symbol: 'GOLD_SGB',
    name: 'Sovereign Gold Bond / 24K Spot',
    category: 'Commodity',
    subCategory: 'Hedge • 24K Gold / SGB',
    exchange: 'MCX / RBI',
    price: 72450.00,
    change: 0.38,
    dayHigh: 72680.00,
    dayLow: 72200.00,
    week52High: 74800.00,
    week52Low: 58500.00,
    peRatio: '+2.5% p.a. Interest',
    marketCap: 'Sovereign Guarantee',
    riskLevel: 'Low',
    cagr3y: '14.5%',
    description: 'Government-backed gold investment offering gold capital appreciation plus 2.5% tax-free annual coupon payout.',
  },
];

/**
 * Deterministic seeded PRNG for consistent historical candlesticks
 */
function getSeedFromSymbol(symbol, timeframe) {
  let hash = 0;
  const str = `${symbol}_${timeframe}`;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function seededRandom(seed) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

/**
 * Generate stable historical OHLC candlesticks (past candles are fixed; only today's candle updates live)
 */
export const generateCandlestickHistory = (basePrice, timeframe = '1M', volatility = 0.015, symbol = 'ASSET') => {
  const countMap = {
    '1D': 24,
    '1W': 7,
    '1M': 30,
    '3M': 60,
    '6M': 90,
    '1Y': 120,
    '5Y': 150,
  };
  const count = countMap[timeframe] || 30;
  const intervalMinutesMap = {
    '1D': 15,
    '1W': 60 * 24,
    '1M': 60 * 24,
    '3M': 60 * 24,
    '6M': 60 * 24 * 2,
    '1Y': 60 * 24 * 3,
    '5Y': 60 * 24 * 12,
  };
  const intervalMinutes = intervalMinutesMap[timeframe] || 60 * 24;

  const now = new Date();
  let seed = getSeedFromSymbol(symbol, timeframe);

  // Generate deterministic baseline prices
  const prices = [basePrice];
  for (let i = 1; i < count; i++) {
    const r1 = seededRandom(seed++);
    const drift = (r1 * 2 - 0.98) * volatility;
    prices.unshift(prices[0] * (1 - drift));
  }

  const rawCandles = [];
  for (let i = 0; i < count; i++) {
    const candleTime = new Date(now.getTime() - (count - 1 - i) * intervalMinutes * 60 * 1000);
    const p = prices[i];
    
    const rOpen = seededRandom(seed++);
    const rHigh = seededRandom(seed++);
    const rLow = seededRandom(seed++);
    const rVol = seededRandom(seed++);

    const openDrift = (rOpen * 2 - 1) * volatility * 0.4;
    const open = Math.round(p * (1 - openDrift) * 100) / 100;
    const close = Math.round(p * 100) / 100;
    
    const wickHigh = Math.max(open, close) * (1 + rHigh * volatility * 0.7);
    const wickLow = Math.min(open, close) * (1 - rLow * volatility * 0.7);
    
    const high = Math.round(wickHigh * 100) / 100;
    const low = Math.round(wickLow * 100) / 100;
    const volume = Math.round(50000 + rVol * 250000);
    const isBullish = close >= open;

    rawCandles.push({
      time: candleTime.toISOString(),
      dateLabel: timeframe === '1D' 
        ? candleTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : candleTime.toLocaleDateString([], { month: 'short', day: 'numeric' }),
      open,
      high,
      low,
      close,
      volume,
      isBullish,
      changePercent: Math.round(((close - open) / open) * 10000) / 100,
      isLiveToday: i === count - 1, // Marks today's live candle
    });
  }

  return rawCandles;
};
