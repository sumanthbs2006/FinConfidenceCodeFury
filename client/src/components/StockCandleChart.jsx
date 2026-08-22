import React, { useState, useMemo, useRef } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Activity,
  Layers,
  Sparkles,
  Maximize2,
  BarChart2,
  Eye,
  Info,
} from 'lucide-react';

const formatINR = (val) => {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
  return `₹${Number(val).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const StockCandleChart = ({
  candles = [],
  timeframe = '1M',
  onTimeframeChange,
  loading = false,
  assetName = 'Asset',
  currentPrice = 0,
}) => {
  const [chartMode, setChartMode] = useState('candles'); // 'candles' | 'line'
  const [showMA, setShowMA] = useState(true);
  const [hoveredCandle, setHoveredCandle] = useState(null);
  const [hoverPos, setHoverPos] = useState({ x: 0, y: 0 });

  const containerRef = useRef(null);

  const TIMEFRAMES = ['1D', '1W', '1M', '3M', '6M', '1Y', '5Y'];

  // Calculate scales and coordinate mappings
  const { minPrice, maxPrice, priceRange, maxVolume } = useMemo(() => {
    if (!candles || candles.length === 0) {
      return { minPrice: 0, maxPrice: 100, priceRange: 100, maxVolume: 100000 };
    }
    const lows = candles.map((c) => c.low);
    const highs = candles.map((c) => c.high);
    const volumes = candles.map((c) => c.volume || 0);

    const min = Math.min(...lows);
    const max = Math.max(...highs);
    const padding = (max - min) * 0.08 || 1;

    return {
      minPrice: Math.max(0, min - padding),
      maxPrice: max + padding,
      priceRange: max - min + padding * 2 || 1,
      maxVolume: Math.max(...volumes) || 100000,
    };
  }, [candles]);

  const activeCandle = hoveredCandle || (candles.length > 0 ? candles[candles.length - 1] : null);

  const width = 800;
  const height = 340;
  const chartHeight = 240;
  const volumeHeight = 60;
  const topPadding = 20;

  const candleWidth = useMemo(() => {
    if (candles.length === 0) return 10;
    const available = width - 40;
    return Math.max(3, Math.min(18, (available / candles.length) * 0.65));
  }, [candles.length]);

  // Generate SVG coordinates for Candlesticks & MA line
  const candleElements = useMemo(() => {
    if (!candles || candles.length === 0) return [];

    const spacing = (width - 60) / Math.max(1, candles.length - 1);

    return candles.map((c, i) => {
      const x = 30 + i * spacing;
      const yOpen = topPadding + chartHeight - ((c.open - minPrice) / priceRange) * chartHeight;
      const yClose = topPadding + chartHeight - ((c.close - minPrice) / priceRange) * chartHeight;
      const yHigh = topPadding + chartHeight - ((c.high - minPrice) / priceRange) * chartHeight;
      const yLow = topPadding + chartHeight - ((c.low - minPrice) / priceRange) * chartHeight;

      const isBullish = c.close >= c.open;
      const bodyTop = Math.min(yOpen, yClose);
      const bodyHeight = Math.max(2, Math.abs(yClose - yOpen));

      // Volume bar
      const volHeight = (c.volume / maxVolume) * volumeHeight;
      const volY = height - volHeight;

      return {
        index: i,
        data: c,
        x,
        yHigh,
        yLow,
        bodyTop,
        bodyHeight,
        isBullish,
        volY,
        volHeight,
      };
    });
  }, [candles, minPrice, priceRange, maxVolume, width, chartHeight, height]);

  // Line / Area Path
  const linePath = useMemo(() => {
    if (candleElements.length === 0) return '';
    return candleElements
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.bodyTop + c.bodyHeight / 2}`)
      .join(' ');
  }, [candleElements]);

  const areaPath = useMemo(() => {
    if (candleElements.length === 0) return '';
    const first = candleElements[0];
    const last = candleElements[candleElements.length - 1];
    return `${linePath} L ${last.x} ${topPadding + chartHeight} L ${first.x} ${topPadding + chartHeight} Z`;
  }, [linePath, candleElements, topPadding, chartHeight]);

  // Moving Average 20 Path
  const maPath = useMemo(() => {
    if (!showMA || candleElements.length < 5) return '';
    const pts = [];
    for (let i = 4; i < candleElements.length; i++) {
      const slice = candles.slice(Math.max(0, i - 19), i + 1);
      const avg = slice.reduce((s, c) => s + c.close, 0) / slice.length;
      const y = topPadding + chartHeight - ((avg - minPrice) / priceRange) * chartHeight;
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${candleElements[i].x} ${y}`);
    }
    return pts.join(' ');
  }, [candleElements, candles, showMA, minPrice, priceRange, topPadding, chartHeight]);

  return (
    <div className="glass-panel p-5 sm:p-6 rounded-3xl border border-slate-800 flex flex-col justify-between select-none relative overflow-hidden shadow-2xl">
      {/* Top Bar: Timeframes, Chart Mode, Indicators */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-3 border-b border-slate-800/80">
        {/* Left: Active Candle OHLC Bar */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {activeCandle ? (
            <>
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-slate-400 font-semibold bg-slate-900 px-2 py-0.5 rounded-lg border border-slate-800">
                  {activeCandle.dateLabel}
                </span>
                {activeCandle.isLiveToday && (
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    <span>Live Today</span>
                  </span>
                )}
              </div>
              <span className="font-mono text-slate-300">
                <span className="text-slate-500 font-bold mr-1">O:</span>
                ₹{activeCandle.open.toFixed(2)}
              </span>
              <span className="font-mono text-slate-300">
                <span className="text-slate-500 font-bold mr-1">H:</span>
                <strong className="text-emerald-400 font-normal">₹{activeCandle.high.toFixed(2)}</strong>
              </span>
              <span className="font-mono text-slate-300">
                <span className="text-slate-500 font-bold mr-1">L:</span>
                <strong className="text-rose-400 font-normal">₹{activeCandle.low.toFixed(2)}</strong>
              </span>
              <span className="font-mono text-slate-300">
                <span className="text-slate-500 font-bold mr-1">C:</span>
                <strong className={activeCandle.isBullish ? 'text-emerald-400' : 'text-rose-400'}>
                  ₹{activeCandle.close.toFixed(2)}
                </strong>
              </span>
              <span
                className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded ${
                  activeCandle.isBullish
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                }`}
              >
                {activeCandle.isBullish ? '+' : ''}
                {activeCandle.changePercent}%
              </span>
            </>
          ) : (
            <span className="text-slate-400">Hover over candlestick to inspect Open, High, Low, Close</span>
          )}
        </div>

        {/* Right Controls: Mode Toggle & Timeframes */}
        <div className="flex items-center gap-2">
          {/* Mode Switch */}
          <div className="flex items-center bg-slate-900/80 p-0.5 rounded-xl border border-slate-800 text-[11px]">
            <button
              type="button"
              onClick={() => setChartMode('candles')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                chartMode === 'candles'
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              🕯️ Candles
            </button>
            <button
              type="button"
              onClick={() => setChartMode('line')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                chartMode === 'line'
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              📈 Area
            </button>
          </div>

          {/* Timeframe Pills */}
          <div className="flex items-center bg-slate-900/80 p-0.5 rounded-xl border border-slate-800 text-[11px] font-mono">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => onTimeframeChange && onTimeframeChange(tf)}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                  timeframe === tf
                    ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* SMA 20 Toggle */}
          <button
            type="button"
            onClick={() => setShowMA(!showMA)}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-mono transition-all border ${
              showMA
                ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30 font-bold'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
            title="Toggle 20-period Moving Average"
          >
            SMA 20
          </button>
        </div>
      </div>

      {/* Main SVG Interactive Chart Area */}
      <div
        ref={containerRef}
        className="w-full relative h-[340px] cursor-crosshair"
        onMouseLeave={() => setHoveredCandle(null)}
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full overflow-visible"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid lines & Price labels */}
          {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
            const y = topPadding + chartHeight * (1 - pct);
            const priceVal = minPrice + priceRange * pct;
            return (
              <g key={i}>
                <line
                  x1={30}
                  y1={y}
                  x2={width - 10}
                  y2={y}
                  stroke="#1E293B"
                  strokeDasharray="4 4"
                  strokeWidth={1}
                />
                <text
                  x={width - 5}
                  y={y - 3}
                  textAnchor="end"
                  fill="#64748B"
                  fontSize={9}
                  fontFamily="monospace"
                >
                  ₹{priceVal.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Volume Separator */}
          <line
            x1={30}
            y1={height - volumeHeight - 5}
            x2={width - 10}
            y2={height - volumeHeight - 5}
            stroke="#1E293B"
            strokeWidth={1}
          />
          <text
            x={35}
            y={height - volumeHeight + 10}
            fill="#475569"
            fontSize={9}
            fontFamily="monospace"
          >
            VOL (SHARES)
          </text>

          {/* Area / Line Mode */}
          {chartMode === 'line' && (
            <>
              <path d={areaPath} fill="url(#areaGradient)" />
              <path
                d={linePath}
                fill="none"
                stroke="#10B981"
                strokeWidth={2.5}
                strokeLinecap="round"
              />
            </>
          )}

          {/* Candlesticks Mode */}
          {chartMode === 'candles' &&
            candleElements.map((el) => {
              const candleColor = el.isBullish ? '#10B981' : '#F43F5E';

              return (
                <g
                  key={el.index}
                  className="transition-opacity hover:opacity-100"
                  onMouseEnter={(e) => {
                    setHoveredCandle(el.data);
                    setHoverPos({ x: el.x, y: el.bodyTop });
                  }}
                >
                  {/* Upper & Lower Shadow Wicks */}
                  <line
                    x1={el.x}
                    y1={el.yHigh}
                    x2={el.x}
                    y2={el.yLow}
                    stroke={candleColor}
                    strokeWidth={1.5}
                  />

                  {/* Real Body Rectangle */}
                  <rect
                    x={el.x - candleWidth / 2}
                    y={el.bodyTop}
                    width={candleWidth}
                    height={el.bodyHeight}
                    fill={candleColor}
                    rx={1.5}
                    className="cursor-pointer"
                  />

                  {/* Volume Bar */}
                  <rect
                    x={el.x - candleWidth / 2}
                    y={el.volY}
                    width={candleWidth}
                    height={el.volHeight}
                    fill={candleColor}
                    opacity={0.35}
                  />
                </g>
              );
            })}

          {/* Moving Average 20 Overlay Line */}
          {showMA && maPath && (
            <path
              d={maPath}
              fill="none"
              stroke="#06B6D4"
              strokeWidth={1.75}
              strokeDasharray="2 2"
            />
          )}

          {/* Crosshair on Hover */}
          {hoveredCandle && (
            <g pointerEvents="none">
              <line
                x1={hoverPos.x}
                y1={topPadding}
                x2={hoverPos.x}
                y2={height}
                stroke="#94A3B8"
                strokeDasharray="2 2"
                strokeWidth={1}
              />
              <circle
                cx={hoverPos.x}
                cy={hoverPos.y}
                r={4}
                fill="#10B981"
                stroke="#FFFFFF"
                strokeWidth={2}
              />
            </g>
          )}
        </svg>

        {/* Date Labels Footer */}
        <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 px-8 pt-1">
          {candles.length > 0 && (
            <>
              <span>{candles[0].dateLabel}</span>
              <span>{candles[Math.floor(candles.length / 2)]?.dateLabel}</span>
              <span>{candles[candles.length - 1].dateLabel}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
