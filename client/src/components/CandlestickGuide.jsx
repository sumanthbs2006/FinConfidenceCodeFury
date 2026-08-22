import React, { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Info,
  Sparkles,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  BookOpen,
  Filter,
} from 'lucide-react';

// SVG Visual Renderer for Single / Multi Candle Patterns
const PatternCandleVisual = ({ patternId }) => {
  switch (patternId) {
    // Basics: Green
    case 'green_basic':
      return (
        <svg viewBox="0 0 60 100" className="w-12 h-20">
          <line x1="30" y1="10" x2="30" y2="30" stroke="#10B981" strokeWidth="2" />
          <rect x="18" y="30" width="24" height="40" rx="2" fill="#10B981" />
          <line x1="30" y1="70" x2="30" y2="90" stroke="#10B981" strokeWidth="2" />
        </svg>
      );
    // Basics: Red
    case 'red_basic':
      return (
        <svg viewBox="0 0 60 100" className="w-12 h-20">
          <line x1="30" y1="10" x2="30" y2="30" stroke="#F43F5E" strokeWidth="2" />
          <rect x="18" y="30" width="24" height="40" rx="2" fill="#F43F5E" />
          <line x1="30" y1="70" x2="30" y2="90" stroke="#F43F5E" strokeWidth="2" />
        </svg>
      );

    // Neutral
    case 'doji':
      return (
        <svg viewBox="0 0 60 100" className="w-12 h-20">
          <line x1="30" y1="10" x2="30" y2="90" stroke="#94A3B8" strokeWidth="2" />
          <line x1="16" y1="50" x2="44" y2="50" stroke="#94A3B8" strokeWidth="4" />
        </svg>
      );
    case 'spinning_top':
      return (
        <svg viewBox="0 0 60 100" className="w-12 h-20">
          <line x1="30" y1="15" x2="30" y2="40" stroke="#10B981" strokeWidth="2" />
          <rect x="20" y="40" width="20" height="20" rx="1" fill="#10B981" />
          <line x1="30" y1="60" x2="30" y2="85" stroke="#10B981" strokeWidth="2" />
        </svg>
      );
    case 'marubozu':
      return (
        <svg viewBox="0 0 60 100" className="w-12 h-20">
          <rect x="16" y="10" width="28" height="80" rx="2" fill="#10B981" />
        </svg>
      );

    // Bullish Single
    case 'hammer':
      return (
        <svg viewBox="0 0 80 100" className="w-16 h-20">
          {/* Prior trend red */}
          <line x1="18" y1="20" x2="18" y2="60" stroke="#F43F5E" strokeWidth="1.5" opacity="0.4" />
          <rect x="12" y="30" width="12" height="25" fill="#F43F5E" opacity="0.4" />
          {/* Hammer green */}
          <line x1="55" y1="25" x2="55" y2="30" stroke="#10B981" strokeWidth="2" />
          <rect x="44" y="30" width="22" height="18" rx="1.5" fill="#10B981" />
          <line x1="55" y1="48" x2="55" y2="92" stroke="#10B981" strokeWidth="2.5" />
        </svg>
      );
    case 'inverted_hammer':
      return (
        <svg viewBox="0 0 80 100" className="w-16 h-20">
          <line x1="18" y1="20" x2="18" y2="60" stroke="#F43F5E" strokeWidth="1.5" opacity="0.4" />
          <rect x="12" y="30" width="12" height="25" fill="#F43F5E" opacity="0.4" />
          {/* Inverted Hammer */}
          <line x1="55" y1="12" x2="55" y2="52" stroke="#10B981" strokeWidth="2.5" />
          <rect x="44" y="52" width="22" height="18" rx="1.5" fill="#10B981" />
          <line x1="55" y1="70" x2="55" y2="76" stroke="#10B981" strokeWidth="1.5" />
        </svg>
      );
    case 'dragonfly_doji':
      return (
        <svg viewBox="0 0 60 100" className="w-12 h-20">
          <line x1="15" y1="25" x2="45" y2="25" stroke="#10B981" strokeWidth="4" />
          <line x1="30" y1="25" x2="30" y2="90" stroke="#10B981" strokeWidth="2" />
        </svg>
      );

    // Bullish Double
    case 'bullish_engulfing':
      return (
        <svg viewBox="0 0 80 100" className="w-16 h-20">
          {/* Red small */}
          <line x1="25" y1="35" x2="25" y2="65" stroke="#F43F5E" strokeWidth="1.5" />
          <rect x="18" y="42" width="14" height="18" fill="#F43F5E" />
          {/* Green big engulfing */}
          <line x1="55" y1="20" x2="55" y2="80" stroke="#10B981" strokeWidth="2" />
          <rect x="44" y="28" width="22" height="46" rx="2" fill="#10B981" />
        </svg>
      );
    case 'piercing_line':
      return (
        <svg viewBox="0 0 80 100" className="w-16 h-20">
          {/* Red candle */}
          <line x1="25" y1="20" x2="25" y2="75" stroke="#F43F5E" strokeWidth="1.5" />
          <rect x="16" y="28" width="18" height="40" fill="#F43F5E" />
          {/* Green candle gaps down, closes > 50% */}
          <line x1="55" y1="40" x2="55" y2="90" stroke="#10B981" strokeWidth="2" />
          <rect x="46" y="45" width="18" height="38" rx="1.5" fill="#10B981" />
        </svg>
      );
    case 'tweezer_bottom':
      return (
        <svg viewBox="0 0 80 100" className="w-16 h-20">
          {/* Red candle with bottom wick at y=85 */}
          <line x1="25" y1="25" x2="25" y2="85" stroke="#F43F5E" strokeWidth="2" />
          <rect x="16" y="32" width="18" height="36" fill="#F43F5E" />
          {/* Green candle matching bottom wick at y=85 */}
          <line x1="55" y1="30" x2="55" y2="85" stroke="#10B981" strokeWidth="2" />
          <rect x="46" y="38" width="18" height="30" fill="#10B981" />
        </svg>
      );

    // Bullish Triple
    case 'morning_star':
      return (
        <svg viewBox="0 0 100 100" className="w-20 h-20">
          {/* 1: Red tall */}
          <line x1="20" y1="15" x2="20" y2="70" stroke="#F43F5E" strokeWidth="1.5" />
          <rect x="12" y="22" width="16" height="40" fill="#F43F5E" />
          {/* 2: Star small at bottom */}
          <line x1="50" y1="68" x2="50" y2="88" stroke="#94A3B8" strokeWidth="1.5" />
          <rect x="44" y="74" width="12" height="8" fill="#F43F5E" />
          {/* 3: Green tall */}
          <line x1="80" y1="22" x2="80" y2="75" stroke="#10B981" strokeWidth="1.5" />
          <rect x="72" y="30" width="16" height="38" fill="#10B981" />
        </svg>
      );
    case 'three_white_soldiers':
      return (
        <svg viewBox="0 0 100 100" className="w-20 h-20">
          <line x1="20" y1="45" x2="20" y2="90" stroke="#10B981" strokeWidth="1.5" />
          <rect x="13" y="55" width="14" height="28" fill="#10B981" />

          <line x1="50" y1="28" x2="50" y2="75" stroke="#10B981" strokeWidth="1.5" />
          <rect x="43" y="38" width="14" height="30" fill="#10B981" />

          <line x1="80" y1="10" x2="80" y2="58" stroke="#10B981" strokeWidth="1.5" />
          <rect x="73" y="20" width="14" height="32" fill="#10B981" />
        </svg>
      );

    // Bearish Single
    case 'shooting_star':
      return (
        <svg viewBox="0 0 80 100" className="w-16 h-20">
          <line x1="18" y1="40" x2="18" y2="80" stroke="#10B981" strokeWidth="1.5" opacity="0.4" />
          <rect x="12" y="45" width="12" height="25" fill="#10B981" opacity="0.4" />
          {/* Shooting star red with long upper wick */}
          <line x1="55" y1="10" x2="55" y2="55" stroke="#F43F5E" strokeWidth="2.5" />
          <rect x="44" y="55" width="22" height="18" rx="1.5" fill="#F43F5E" />
          <line x1="55" y1="73" x2="55" y2="78" stroke="#F43F5E" strokeWidth="1.5" />
        </svg>
      );
    case 'hanging_man':
      return (
        <svg viewBox="0 0 80 100" className="w-16 h-20">
          <line x1="18" y1="40" x2="18" y2="80" stroke="#10B981" strokeWidth="1.5" opacity="0.4" />
          <rect x="12" y="45" width="12" height="25" fill="#10B981" opacity="0.4" />
          {/* Hanging man */}
          <line x1="55" y1="25" x2="55" y2="30" stroke="#F43F5E" strokeWidth="2" />
          <rect x="44" y="30" width="22" height="18" rx="1.5" fill="#F43F5E" />
          <line x1="55" y1="48" x2="55" y2="92" stroke="#F43F5E" strokeWidth="2.5" />
        </svg>
      );
    case 'gravestone_doji':
      return (
        <svg viewBox="0 0 60 100" className="w-12 h-20">
          <line x1="30" y1="10" x2="30" y2="75" stroke="#F43F5E" strokeWidth="2" />
          <line x1="15" y1="75" x2="45" y2="75" stroke="#F43F5E" strokeWidth="4" />
        </svg>
      );

    // Bearish Double
    case 'bearish_engulfing':
      return (
        <svg viewBox="0 0 80 100" className="w-16 h-20">
          {/* Green small */}
          <line x1="25" y1="35" x2="25" y2="65" stroke="#10B981" strokeWidth="1.5" />
          <rect x="18" y="42" width="14" height="18" fill="#10B981" />
          {/* Red big engulfing */}
          <line x1="55" y1="20" x2="55" y2="80" stroke="#F43F5E" strokeWidth="2" />
          <rect x="44" y="28" width="22" height="46" rx="2" fill="#F43F5E" />
        </svg>
      );
    case 'dark_cloud_cover':
      return (
        <svg viewBox="0 0 80 100" className="w-16 h-20">
          {/* Green candle */}
          <line x1="25" y1="20" x2="25" y2="75" stroke="#10B981" strokeWidth="1.5" />
          <rect x="16" y="28" width="18" height="40" fill="#10B981" />
          {/* Red candle opens high, pierces down past 50% */}
          <line x1="55" y1="12" x2="55" y2="65" stroke="#F43F5E" strokeWidth="2" />
          <rect x="46" y="20" width="18" height="38" rx="1.5" fill="#F43F5E" />
        </svg>
      );
    case 'tweezer_top':
      return (
        <svg viewBox="0 0 80 100" className="w-16 h-20">
          {/* Green candle with top wick at y=15 */}
          <line x1="25" y1="15" x2="25" y2="75" stroke="#10B981" strokeWidth="2" />
          <rect x="16" y="28" width="18" height="36" fill="#10B981" />
          {/* Red candle matching top wick at y=15 */}
          <line x1="55" y1="15" x2="55" y2="70" stroke="#F43F5E" strokeWidth="2" />
          <rect x="46" y="30" width="18" height="32" fill="#F43F5E" />
        </svg>
      );

    // Bearish Triple
    case 'evening_star':
      return (
        <svg viewBox="0 0 100 100" className="w-20 h-20">
          {/* 1: Green tall */}
          <line x1="20" y1="30" x2="20" y2="85" stroke="#10B981" strokeWidth="1.5" />
          <rect x="12" y="38" width="16" height="40" fill="#10B981" />
          {/* 2: Star small at top */}
          <line x1="50" y1="12" x2="50" y2="32" stroke="#94A3B8" strokeWidth="1.5" />
          <rect x="44" y="18" width="12" height="8" fill="#F43F5E" />
          {/* 3: Red tall */}
          <line x1="80" y1="28" x2="80" y2="80" stroke="#F43F5E" strokeWidth="1.5" />
          <rect x="72" y="35" width="16" height="38" fill="#F43F5E" />
        </svg>
      );
    case 'three_black_crows':
      return (
        <svg viewBox="0 0 100 100" className="w-20 h-20">
          <line x1="20" y1="10" x2="20" y2="55" stroke="#F43F5E" strokeWidth="1.5" />
          <rect x="13" y="18" width="14" height="28" fill="#F43F5E" />

          <line x1="50" y1="25" x2="50" y2="72" stroke="#F43F5E" strokeWidth="1.5" />
          <rect x="43" y="35" width="14" height="30" fill="#F43F5E" />

          <line x1="80" y1="42" x2="80" y2="90" stroke="#F43F5E" strokeWidth="1.5" />
          <rect x="73" y="52" width="14" height="32" fill="#F43F5E" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 60 100" className="w-12 h-20">
          <line x1="30" y1="15" x2="30" y2="85" stroke="#64748B" strokeWidth="2" />
          <rect x="18" y="35" width="24" height="30" rx="2" fill="#64748B" />
        </svg>
      );
  }
};

const CANDLESTICK_DATABASE = [
  // 1. BASICS
  {
    id: 'green_basic',
    name: 'Bullish (Green) Candlestick',
    category: 'basics',
    type: 'Green Candle',
    signal: 'Buyers in Control (Bullish Momentum)',
    meaning:
      'Closing Price > Opening Price. Strong buying demand pushed the asset price higher during the session.',
    investorTip:
      'Indicates positive accumulation. A large real body with short shadows reflects decisive buyer dominance.',
    reliability: 'High',
  },
  {
    id: 'red_basic',
    name: 'Bearish (Red) Candlestick',
    category: 'basics',
    type: 'Red Candle',
    signal: 'Sellers in Control (Bearish Momentum)',
    meaning:
      'Closing Price < Opening Price. Selling supply overwhelmed buyers, pulling the asset lower during the session.',
    investorTip:
      'Indicates profit taking or distribution. If occurring on heavy volume, beware of downward momentum.',
    reliability: 'High',
  },

  // 2. BULLISH SINGLE
  {
    id: 'hammer',
    name: 'Hammer Pattern',
    category: 'bullish',
    type: 'Single Candle Reversal',
    signal: 'Bullish Bottom Reversal',
    meaning:
      'Appears at the bottom of a downtrend. Bears attempted a heavy sell-off, but buyers aggressively stepped in and pushed the price all the way back up to close near the session high.',
    investorTip:
      'Look for the lower shadow to be at least 2x the length of the real body. Wait for the next candle to open or close higher to confirm entry.',
    reliability: 'High Reversal Signal',
  },
  {
    id: 'inverted_hammer',
    name: 'Inverted Hammer',
    category: 'bullish',
    type: 'Single Candle Reversal',
    signal: 'Bullish Upside Pressure',
    meaning:
      'Found at bottoms. Buyers attempted a strong rally (long upper wick). Even though price retraced, it proves bulls are testing resistance and ready to reverse the downtrend.',
    investorTip:
      'Needs confirmation: Buy only when the following candle closes above the high of the inverted hammer.',
    reliability: 'Moderate Reversal',
  },
  {
    id: 'dragonfly_doji',
    name: 'Dragonfly Doji',
    category: 'bullish',
    type: 'Single Candle Reversal',
    signal: 'Extreme Bullish Rejection of Lows',
    meaning:
      'Open, High, and Close are identical at the peak, with a long lower shadow showing severe rejection of lower prices by institutional buyers.',
    investorTip:
      'One of the most potent bottom reversal signals when spotted near major technical support or 200 EMA.',
    reliability: 'Very High',
  },

  // 3. BULLISH DOUBLE
  {
    id: 'bullish_engulfing',
    name: 'Bullish Engulfing',
    category: 'bullish',
    type: 'Double Candle Reversal',
    signal: 'Powerful Bullish Takeover',
    meaning:
      'A small red candle is followed by a much larger green candle whose real body completely swallows/engulfs the previous red candle from high to low.',
    investorTip:
      'Indicates buyers have completely overwhelmed the sellers. Place stop-loss just below the low of the green engulfing candle.',
    reliability: 'High Win-Rate Pattern',
  },
  {
    id: 'piercing_line',
    name: 'Piercing Line',
    category: 'bullish',
    type: 'Double Candle Reversal',
    signal: 'Bullish Counter-Attack',
    meaning:
      'A deep red candle is followed by a green candle that opens below the prior low but rallies strongly to close more than 50% into the red candle’s body.',
    investorTip:
      'Signals a failure of the bears to maintain their gap-down advantage. A strong value buy signal for swing traders.',
    reliability: 'Moderate to High',
  },
  {
    id: 'tweezer_bottom',
    name: 'Tweezer Bottom',
    category: 'bullish',
    type: 'Double Candle Reversal',
    signal: 'Strong Hard Floor Support',
    meaning:
      'Two consecutive candles (one red, one green) having matching low wicks reaching the exact same price floor without breaking.',
    investorTip:
      'Proves the market found solid institutional support. Excellent risk-reward entry with a tight stop-loss right below the twin wicks.',
    reliability: 'High',
  },

  // 4. BULLISH TRIPLE
  {
    id: 'morning_star',
    name: 'Morning Star',
    category: 'bullish',
    type: 'Triple Candle Reversal',
    signal: 'Classic 3-Day Bullish Dawn',
    meaning:
      '1st day: Deep red candle. 2nd day: Small indecision star candle gapping down. 3rd day: Long green candle closing deep into the 1st day’s body.',
    investorTip:
      'One of the most reliable 3-candle trend-change patterns in equity markets. Confirms the bottom is in.',
    reliability: 'Extremely High',
  },
  {
    id: 'three_white_soldiers',
    name: 'Three White (Green) Soldiers',
    category: 'bullish',
    type: 'Triple Candle Continuation',
    signal: 'Unstoppable Bullish Expansion',
    meaning:
      'Three consecutive tall green candles, each opening within the previous candle body and closing at higher highs with small wicks.',
    investorTip:
      'Reflects relentless institutional accumulation. Avoid shorting or selling assets showing this pattern.',
    reliability: 'Very High',
  },

  // 5. BEARISH SINGLE
  {
    id: 'shooting_star',
    name: 'Shooting Star',
    category: 'bearish',
    type: 'Single Candle Reversal',
    signal: 'Bearish Top Reversal',
    meaning:
      'Appears at the peak of an uptrend. Bulls rallied price to new highs, but aggressive sellers dumped supply, forcing the candle to close near its low with a long upper wick.',
    investorTip:
      'Signals exhaustion of the rally. Consider booking partial profits or tightening trailing stop-losses.',
    reliability: 'High Top Signal',
  },
  {
    id: 'hanging_man',
    name: 'Hanging Man',
    category: 'bearish',
    type: 'Single Candle Reversal',
    signal: 'Early Warning of Buyer Exhaustion',
    meaning:
      'Looks like a hammer but occurs at the top of a rally. Shows that bears were able to drive prices down significantly during the session before a fragile recovery.',
    investorTip:
      'High risk of top rollover. If the next candle opens lower, it confirms an exit or hedge signal.',
    reliability: 'Moderate',
  },
  {
    id: 'gravestone_doji',
    name: 'Gravestone Doji',
    category: 'bearish',
    type: 'Single Candle Reversal',
    signal: 'Severe Rejection of Rally Highs',
    meaning:
      'Open, Low, and Close are identical at the bottom, with a very long upper shadow showing buyers tried to breakout but were completely smashed back down.',
    investorTip:
      'Named "Gravestone" because bulls died defending the highs. Strong sell/short confirmation pattern.',
    reliability: 'Very High',
  },

  // 6. BEARISH DOUBLE
  {
    id: 'bearish_engulfing',
    name: 'Bearish Engulfing',
    category: 'bearish',
    type: 'Double Candle Reversal',
    signal: 'Decisive Bearish Takeover',
    meaning:
      'A small green candle is completely engulfed by a heavy, wide-range red candle opening higher and closing below the low of the green candle.',
    investorTip:
      'Institutional distribution signal. Often marks the end of a multi-week bull run.',
    reliability: 'High',
  },
  {
    id: 'dark_cloud_cover',
    name: 'Dark Cloud Cover',
    category: 'bearish',
    type: 'Double Candle Reversal',
    signal: 'Bearish Reversal at Resistance',
    meaning:
      'Following a strong green candle, the next day opens at new highs but sells off intensely to close below the 50% midpoint of the previous green candle.',
    investorTip:
      'Signals buyer capitulation. Exit long positions or buy downside protection.',
    reliability: 'High',
  },
  {
    id: 'tweezer_top',
    name: 'Tweezer Top',
    category: 'bearish',
    type: 'Double Candle Reversal',
    signal: 'Firm Hard Ceiling Resistance',
    meaning:
      'Two consecutive candles (one green, one red) reach the exact same high peak wick without either being able to penetrate above.',
    investorTip:
      'Indicates a heavy institutional sell wall at that exact price level. Great risk-reward for taking profits.',
    reliability: 'High',
  },

  // 7. BEARISH TRIPLE
  {
    id: 'evening_star',
    name: 'Evening Star',
    category: 'bearish',
    type: 'Triple Candle Reversal',
    signal: 'Classic 3-Day Bearish Sunset',
    meaning:
      '1st day: Tall green candle. 2nd day: Small indecision star candle gapping up. 3rd day: Heavy red candle closing deep into the 1st day’s body.',
    investorTip:
      'The direct opposite of the Morning Star. Confirms that bulls have lost control and a downtrend has begun.',
    reliability: 'Extremely High',
  },
  {
    id: 'three_black_crows',
    name: 'Three Black (Red) Crows',
    category: 'bearish',
    type: 'Triple Candle Reversal',
    signal: 'Heavy Institutional Distribution',
    meaning:
      'Three consecutive long red candles, each opening within the prior real body and closing at consecutively lower lows with minimal bottom wicks.',
    investorTip:
      'Do not try to "catch a falling knife" when three black crows appear. Wait for a solid base before buying.',
    reliability: 'Very High',
  },

  // 8. NEUTRAL
  {
    id: 'doji',
    name: 'Standard Doji (Cross)',
    category: 'neutral',
    type: 'Indecision / Balance',
    signal: 'Tug-of-War / Equilibrium',
    meaning:
      'Open and Close prices are virtually identical. Neither bulls nor bears could gain ground by the session close.',
    investorTip:
      'Indicates market pause. In an extended trend, a Doji warns of potential trend exhaustion.',
    reliability: 'Moderate',
  },
  {
    id: 'spinning_top',
    name: 'Spinning Top',
    category: 'neutral',
    type: 'Indecision',
    signal: 'Low Directional Conviction',
    meaning:
      'Small real body with equal upper and lower shadows. High volatility during the session but zero net progress.',
    investorTip:
      'Represents a consolidation phase. Wait for a breakout candle outside the spinning top’s range.',
    reliability: 'Neutral Indicator',
  },
  {
    id: 'marubozu',
    name: 'Marubozu (Pure Momentum)',
    category: 'neutral',
    type: 'Directional Momentum',
    signal: '100% Uncontested Momentum',
    meaning:
      'A candlestick with NO upper or lower wicks (or very tiny). Green Marubozu opened at Low and closed at High. Red Marubozu opened at High and closed at Low.',
    investorTip:
      'Shows extreme directional conviction. Trade in the direction of the Marubozu breakout.',
    reliability: 'Extremely High',
  },
];

export const CandlestickGuide = () => {
  const [activeTab, setActiveTab] = useState('all'); // all, basics, bullish, bearish, neutral, tips
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPattern, setSelectedPattern] = useState(CANDLESTICK_DATABASE[0]);
  const [isExpanded, setIsExpanded] = useState(true);

  const filteredPatterns = CANDLESTICK_DATABASE.filter((p) => {
    const matchesTab = activeTab === 'all' || p.category === activeTab;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.signal.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.meaning.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="glass-panel rounded-3xl border border-slate-800 shadow-2xl overflow-hidden mb-8 transition-all">
      {/* Header Bar */}
      <div className="p-6 sm:p-8 border-b border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/40">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Technical Analysis & Price Action</span>
            </span>
            <span className="text-xs text-slate-600">•</span>
            <span className="text-xs text-slate-400">Master Trader Reference</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-1 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-400" />
            <span>Trading Candlesticks Intelligence Guide</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Understand the characteristic psychology behind Green vs Red candles, shadows, reversal formations, and essential investor decision rules.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="self-start md:self-auto flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
        >
          <span>{isExpanded ? 'Collapse Guide' : 'Expand Guide'}</span>
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {isExpanded && (
        <div className="p-6 sm:p-8 space-y-8">
          {/* 1. Candlestick Anatomy: Green vs Red Visual Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Green (Bullish) Anatomy */}
            <div className="p-6 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  <span>BULLISH CANDLESTICK (GREEN)</span>
                </span>
                <span className="text-xs font-mono text-emerald-400 font-bold">Close &gt; Open</span>
              </div>

              <div className="flex items-center gap-6 my-2">
                <div className="flex-shrink-0 flex items-center justify-center p-3 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-inner">
                  <PatternCandleVisual patternId="green_basic" />
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="flex items-center gap-2 text-slate-300">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span><strong>Upper Shadow (Wick):</strong> Highest Price reached</span>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-300 font-semibold">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span><strong>Top of Real Body:</strong> Closing Price (Bulls Won)</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <span className="w-2 h-2 rounded-full bg-slate-500" />
                    <span><strong>Bottom of Real Body:</strong> Opening Price</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-300">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span><strong>Lower Shadow (Tail):</strong> Lowest Price reached</span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-300 mt-3 pt-3 border-t border-emerald-500/20 leading-relaxed">
                💡 <strong>Investor Meaning:</strong> Buyers dominated the session. Long lower wicks show aggressive dip-buying, while large solid green bodies indicate strong institutional accumulation.
              </p>
            </div>

            {/* Red (Bearish) Anatomy */}
            <div className="p-6 rounded-2xl bg-rose-950/20 border border-rose-500/30 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1.5">
                  <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
                  <span>BEARISH CANDLESTICK (RED)</span>
                </span>
                <span className="text-xs font-mono text-rose-400 font-bold">Close &lt; Open</span>
              </div>

              <div className="flex items-center gap-6 my-2">
                <div className="flex-shrink-0 flex items-center justify-center p-3 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-inner">
                  <PatternCandleVisual patternId="red_basic" />
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="flex items-center gap-2 text-slate-300">
                    <span className="w-2 h-2 rounded-full bg-rose-400" />
                    <span><strong>Upper Shadow (Wick):</strong> Highest Price reached</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <span className="w-2 h-2 rounded-full bg-slate-500" />
                    <span><strong>Top of Real Body:</strong> Opening Price</span>
                  </div>
                  <div className="flex items-center gap-2 text-rose-300 font-semibold">
                    <span className="w-2 h-2 rounded-full bg-rose-400" />
                    <span><strong>Bottom of Real Body:</strong> Closing Price (Bears Won)</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-300">
                    <span className="w-2 h-2 rounded-full bg-rose-400" />
                    <span><strong>Lower Shadow (Tail):</strong> Lowest Price reached</span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-300 mt-3 pt-3 border-t border-rose-500/20 leading-relaxed">
                ⚠️ <strong>Investor Meaning:</strong> Sellers controlled the closing price. Long upper wicks show that a rally was rejected, while large solid red bodies warn of distribution or panic selling.
              </p>
            </div>
          </div>

          {/* 2. Interactive Filter Tabs & Pattern Explorer */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto text-xs pb-1 sm:pb-0">
                {[
                  { id: 'all', label: 'All Patterns (20+)' },
                  { id: 'bullish', label: '🟢 Bullish Reversals' },
                  { id: 'bearish', label: '🔴 Bearish Reversals' },
                  { id: 'neutral', label: '⚖️ Neutral & Indecision' },
                  { id: 'basics', label: '🕯️ Anatomy Basics' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all text-xs ${
                      activeTab === tab.id
                        ? 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                        : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Search Bar */}
              <input
                type="text"
                placeholder="Search pattern (e.g. Hammer, Morning Star)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="px-3.5 py-1.5 text-xs bg-slate-900/80 border border-slate-800 rounded-xl text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50 w-full sm:w-64"
              />
            </div>

            {/* Pattern Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPatterns.map((pattern) => {
                const isBullish = pattern.category === 'bullish';
                const isBearish = pattern.category === 'bearish';

                return (
                  <div
                    key={pattern.id}
                    className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col justify-between hover:shadow-xl group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div>
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mb-1 border ${
                              isBullish
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                : isBearish
                                ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                : 'bg-slate-800 text-slate-300 border-slate-700'
                            }`}
                          >
                            {pattern.type}
                          </span>
                          <h4 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">
                            {pattern.name}
                          </h4>
                        </div>

                        {/* Candlestick SVG */}
                        <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                          <PatternCandleVisual patternId={pattern.id} />
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed mb-3">
                        {pattern.meaning}
                      </p>
                    </div>

                    <div className="space-y-2 pt-3 border-t border-slate-800/80 text-xs">
                      <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800/80">
                        <span className="text-[10px] uppercase font-bold text-amber-400 block mb-0.5">
                          💡 Investor Action Tip:
                        </span>
                        <span className="text-slate-300 text-[11px] leading-relaxed">
                          {pattern.investorTip}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 font-mono">
                        <span>Signal: <strong>{pattern.signal}</strong></span>
                        <span className="text-emerald-400 font-semibold">{pattern.reliability}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Golden Rules of Candlestick Investing */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-slate-900 to-purple-950/40 border border-indigo-500/30">
            <h3 className="text-base font-bold text-white flex items-center gap-2 mb-4">
              <Lightbulb className="w-5 h-5 text-amber-400" />
              <span>4 Golden Rules for Every Candlestick Investor</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                <div className="flex items-center gap-2 font-bold text-emerald-400 mb-1.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-[10px]">1</span>
                  <span>Context Over Form</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  A Hammer at a 52-week low is a high-probability reversal. A Hammer in the middle of a sideways chop has near-zero predictive value.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                <div className="flex items-center gap-2 font-bold text-cyan-400 mb-1.5">
                  <span className="w-5 h-5 rounded-full bg-cyan-500/20 flex items-center justify-center text-[10px]">2</span>
                  <span>Volume Validation</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Reversal candles (like Engulfing or Morning Star) backed by above-average volume have an 80%+ higher success rate.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                <div className="flex items-center gap-2 font-bold text-purple-400 mb-1.5">
                  <span className="w-5 h-5 rounded-full bg-purple-500/20 flex items-center justify-center text-[10px]">3</span>
                  <span>Confirmation Candle</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Never rush before candle close. Wait for the subsequent confirmation candle to close above/below the pattern high/low.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                <div className="flex items-center gap-2 font-bold text-rose-400 mb-1.5">
                  <span className="w-5 h-5 rounded-full bg-rose-500/20 flex items-center justify-center text-[10px]">4</span>
                  <span>Strict Stop-Loss</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Always place your stop-loss order 1-2 ticks below the lowest wick of a bullish pattern or above the highest wick of a bearish pattern.
                </p>
              </div>
            </div>
          </div>

          {/* 4. Important Statistical & Market Risk Disclaimer Note */}
          <div className="p-5 rounded-2xl bg-amber-950/20 border border-amber-500/30 flex flex-col sm:flex-row items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="space-y-1 text-xs">
              <h4 className="font-bold text-amber-300 flex items-center gap-2">
                <span>Important Statistical & Analytical Risk Notice</span>
              </h4>
              <p className="text-slate-300 leading-relaxed">
                Please note that all candlestick patterns, technical indicators, and price action predictions are modeled based on <strong>past statistical and analytical data</strong>. These can <strong>never be 100% accurate</strong> because financial markets are inherently dynamic and driven by shifting human psychology, breaking macroeconomic events, regulatory policies, and unpredictable day-to-day phenomena.
              </p>
              <p className="text-slate-400 text-[11px] pt-1">
                ⚠️ Always practice prudent risk management, maintain diversified asset allocations, and never commit capital you cannot afford to risk.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
