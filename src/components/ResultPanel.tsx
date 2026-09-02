import React, { useState, useEffect } from 'react';
import { CalculationInput, CalculationResult } from '../types';
import { formatCurrency, generateShareText, generateResultCardImage } from '../utils/calculator';
import {
  TrendingUp,
  TrendingDown,
  PieChart,
  Copy,
  Download,
  Check,
  ChevronDown,
  ChevronUp,
  Scale,
  Sparkles,
  BookmarkPlus,
  Boxes,
  Receipt,
} from 'lucide-react';

interface ResultPanelProps {
  result: CalculationResult | null;
  input: CalculationInput;
  onSaveToHistory: () => void;
  onOpenCompare: () => void;
  hasCalculated: boolean;
}

// Smooth numeric counter animation hook
function useAnimatedNumber(target: number, duration = 400): number {
  const [current, setCurrent] = useState(target);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const startValue = current;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const nextValue = startValue + (target - startValue) * ease;
      setCurrent(nextValue);

      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    const animId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(animId);
  }, [target]);

  return current;
}

export const ResultPanel: React.FC<ResultPanelProps> = ({
  result,
  input,
  onSaveToHistory,
  onOpenCompare,
  hasCalculated,
}) => {
  const [chartView, setChartView] = useState<'bar' | 'donut'>('bar');
  const [isBreakdownOpen, setIsBreakdownOpen] = useState(true);
  const [copiedText, setCopiedText] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [savedHistory, setSavedHistory] = useState(false);

  const animatedProfit = useAnimatedNumber(result ? result.netProfit : 0);

  if (!hasCalculated || !result || result.totalRevenue === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none flex flex-col items-center justify-center text-center min-h-[460px] relative overflow-hidden">
        {/* Pulsing visual mockup placeholder */}
        <div className="w-full max-w-sm space-y-4 animate-pulse-subtle opacity-70">
          <div className="h-6 w-32 bg-slate-200 dark:bg-slate-800 rounded-lg mx-auto" />
          <div className="h-20 w-full bg-slate-100 dark:bg-slate-800/60 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand-100 dark:bg-brand-950 flex items-center justify-center text-brand-600">
                <Sparkles className="w-5 h-5 animate-spin" />
              </div>
              <div className="text-left space-y-1">
                <div className="h-4 w-28 bg-slate-200 dark:bg-slate-700 rounded" />
                <div className="h-3 w-40 bg-slate-100 dark:bg-slate-800 rounded" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="h-16 bg-slate-100 dark:bg-slate-800/40 rounded-xl" />
            <div className="h-16 bg-slate-100 dark:bg-slate-800/40 rounded-xl" />
          </div>

          {/* Placeholder horizontal chart outline */}
          <div className="space-y-1.5 pt-2">
            <div className="h-3 w-24 bg-slate-200 dark:bg-slate-700 rounded" />
            <div className="h-5 w-full bg-gradient-to-r from-emerald-500/20 via-brand-500/20 to-amber-500/20 rounded-full" />
          </div>
        </div>

        <div className="mt-8 z-10">
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
            Awaiting Calculation
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
            Enter your sold price and item cost on the left to see your live profit, eBay fee distribution, and break-even targets.
          </p>
        </div>
      </div>
    );
  }

  const isProfit = result.netProfit >= 0;

  // Proportions for visual chart
  const revenue = Math.max(1, result.totalRevenue);
  const profitPortion = Math.max(0, result.netProfit);
  const feesPortion = result.totalFees;
  const itemCostPortion = result.itemCost;
  const shippingPortion = result.shippingCost;
  const otherCostPortion = result.otherCosts;

  const profitPct = Math.max(0, (profitPortion / revenue) * 100);
  const feesPct = (feesPortion / revenue) * 100;
  const itemCostPct = (itemCostPortion / revenue) * 100;
  const shippingCostPct = (shippingPortion / revenue) * 100;
  const otherCostPct = (otherCostPortion / revenue) * 100;

  // Filter out any 0% or zero-value segments
  const activeSegments = [
    {
      id: 'profit',
      label: 'Net Profit',
      value: profitPortion,
      pct: profitPct,
      color: 'bg-emerald-500',
      hex: '#10b981',
      show: isProfit && profitPortion > 0.005,
    },
    {
      id: 'fees',
      label: 'eBay Fees',
      value: feesPortion,
      pct: feesPct,
      color: 'bg-purple-500',
      hex: '#a855f7',
      show: feesPortion > 0.005,
    },
    {
      id: 'item',
      label: 'Item Cost',
      value: itemCostPortion,
      pct: itemCostPct,
      color: 'bg-sky-500',
      hex: '#0ea5e9',
      show: itemCostPortion > 0.005,
    },
    {
      id: 'shipping',
      label: 'Shipping',
      value: shippingPortion,
      pct: shippingCostPct,
      color: 'bg-amber-500',
      hex: '#f59e0b',
      show: shippingPortion > 0.005,
    },
    {
      id: 'other',
      label: 'Other Costs',
      value: otherCostPortion,
      pct: otherCostPct,
      color: 'bg-indigo-400',
      hex: '#818cf8',
      show: otherCostPortion > 0.005,
    },
  ].filter((s) => s.show);

  const handleCopyText = async () => {
    const text = generateShareText(input, result);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2500);
    } catch (e) {
      console.error('Failed to copy text', e);
    }
  };

  const handleDownloadImage = async () => {
    setIsGeneratingImage(true);
    try {
      const dataUrl = await generateResultCardImage(result, input);
      if (dataUrl) {
        const link = document.createElement('a');
        link.download = `feevibe-ebay-${input.region}-${Date.now()}.png`;
        link.href = dataUrl;
        link.click();
      }
    } catch (e) {
      console.error('Failed to generate image', e);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleSave = () => {
    onSaveToHistory();
    setSavedHistory(true);
    setTimeout(() => setSavedHistory(false), 2500);
  };

  // Cumulative offset for donut chart
  let cumulativeDonutOffset = 0;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none space-y-6 animate-fade-in">
      {/* Top Banner & Action Icons */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Profit & Fee Analysis
          </span>
        </div>

        {/* Quick Toolbar */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleCopyText}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
            title="Copy breakdown as formatted text"
          >
            {copiedText ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Copy Text</span>
              </>
            )}
          </button>

          <button
            onClick={handleDownloadImage}
            disabled={isGeneratingImage}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors disabled:opacity-50 cursor-pointer"
            title="Download branded share card image"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Image</span>
          </button>

          <button
            onClick={handleSave}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-brand-700 dark:text-brand-300 bg-brand-50 dark:bg-brand-950/60 hover:bg-brand-100 dark:hover:bg-brand-900 border border-brand-200 dark:border-brand-800 transition-colors cursor-pointer"
            title="Save to local history"
          >
            {savedHistory ? (
              <>
                <Check className="w-3.5 h-3.5 text-brand-600" />
                <span>Saved!</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Save</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Hero Net Profit Box */}
      <div
        className={`relative p-5 sm:p-6 rounded-2xl border transition-all duration-300 ${
          isProfit
            ? 'bg-gradient-to-br from-emerald-50/80 via-emerald-50/30 to-transparent dark:from-emerald-950/40 dark:via-emerald-950/10 dark:to-transparent border-emerald-300 dark:border-emerald-800/80 shadow-lg shadow-emerald-500/5'
            : 'bg-gradient-to-br from-rose-50/80 via-rose-50/30 to-transparent dark:from-rose-950/40 dark:via-rose-950/10 dark:to-transparent border-rose-300 dark:border-rose-800/80 shadow-lg shadow-rose-500/5'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              {isProfit ? (
                <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <TrendingDown className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              )}
              <span>Estimated Net Profit</span>
            </span>

            <div className="mt-1 flex items-baseline gap-2">
              <span
                className={`text-3xl sm:text-4xl md:text-5xl font-extrabold font-mono tracking-tight ${
                  isProfit ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {isProfit ? '+' : ''}
                {formatCurrency(animatedProfit, input.region)}
              </span>
            </div>
          </div>

          {/* Quick status pill */}
          <div className="self-start sm:self-center">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                isProfit
                  ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700'
                  : 'bg-rose-100 dark:bg-rose-900/60 text-rose-800 dark:text-rose-200 border border-rose-300 dark:border-rose-700'
              }`}
            >
              {isProfit ? '✓ Profitable Sale' : '⚠ Negative Return'}
            </span>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-200/60 dark:border-slate-800/60 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
          <span>Total Revenue: <strong>{formatCurrency(result.totalRevenue, input.region)}</strong></span>
          <span>Total Expenses: <strong>{formatCurrency(result.totalExpenses, input.region)}</strong></span>
          {result.buyerSalesTax > 0 && (
            <span className="text-sky-600 dark:text-sky-400 flex items-center gap-1">
              <Receipt className="w-3.5 h-3.5" />
              <span>Buyer Paid: <strong>{formatCurrency(result.totalChargedToBuyer, input.region)}</strong> (incl. tax)</span>
            </span>
          )}
        </div>
      </div>

      {/* Bulk Order Volume Card (If Bulk enabled) */}
      {result.bulkSummary && result.bulkSummary.quantity > 1 && (
        <div className="p-4 bg-gradient-to-br from-brand-50/80 via-purple-50/40 to-indigo-50/60 dark:from-brand-950/40 dark:via-purple-950/20 dark:to-indigo-950/40 rounded-xl border border-brand-200 dark:border-brand-800/70 space-y-3 animate-fade-in">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-800 dark:text-brand-300 flex items-center gap-1.5">
              <Boxes className="w-4 h-4 text-brand-600" />
              <span>Bulk Order Volume ({result.bulkSummary.quantity} Orders)</span>
            </span>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-brand-100 dark:bg-brand-900 text-brand-700 dark:text-brand-300 border border-brand-300 dark:border-brand-700">
              Volume Multiplier Active
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-2.5 bg-white/90 dark:bg-slate-900/90 rounded-lg border border-brand-100 dark:border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block">Total Revenue</span>
              <span className="text-sm font-bold font-mono text-slate-900 dark:text-white">
                {formatCurrency(result.bulkSummary.totalRevenue, input.region)}
              </span>
            </div>
            <div className="p-2.5 bg-white/90 dark:bg-slate-900/90 rounded-lg border border-brand-100 dark:border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block">Total Direct Costs</span>
              <span className="text-sm font-bold font-mono text-slate-900 dark:text-white">
                {formatCurrency(result.bulkSummary.totalItemCosts, input.region)}
              </span>
            </div>
            <div className="p-2.5 bg-white/90 dark:bg-slate-900/90 rounded-lg border border-brand-100 dark:border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block">Total eBay Fees</span>
              <span className="text-sm font-bold font-mono text-purple-600 dark:text-purple-400">
                {formatCurrency(result.bulkSummary.totalFees, input.region)}
              </span>
            </div>
            <div className="p-2.5 bg-white/90 dark:bg-slate-900/90 rounded-lg border border-brand-100 dark:border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block">Total Net Profit</span>
              <span
                className={`text-sm font-bold font-mono ${
                  result.bulkSummary.totalNetProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'
                }`}
              >
                {result.bulkSummary.totalNetProfit >= 0 ? '+' : ''}
                {formatCurrency(result.bulkSummary.totalNetProfit, input.region)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 4 Essential Stat Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Profit Margin */}
        <div className="p-3.5 bg-slate-50 dark:bg-slate-850/80 rounded-xl border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Profit Margin
          </span>
          <div className="mt-1 flex items-baseline gap-1">
            <span
              className={`text-lg sm:text-xl font-bold font-mono ${
                result.profitMargin >= 20
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : result.profitMargin > 0
                  ? 'text-slate-900 dark:text-white'
                  : 'text-rose-500'
              }`}
            >
              {result.profitMargin.toFixed(1)}%
            </span>
          </div>
          {/* Mini progress bar */}
          <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                result.profitMargin >= 20 ? 'bg-emerald-500' : result.profitMargin > 0 ? 'bg-brand-500' : 'bg-rose-500'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, result.profitMargin))}%` }}
            />
          </div>
        </div>

        {/* ROI */}
        <div className="p-3.5 bg-slate-50 dark:bg-slate-850/80 rounded-xl border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Return on Investment (ROI)
          </span>
          <div className="mt-1 flex items-baseline gap-1">
            <span
              className={`text-lg sm:text-xl font-bold font-mono ${
                result.roi >= 50
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : result.roi > 0
                  ? 'text-slate-900 dark:text-white'
                  : 'text-rose-500'
              }`}
            >
              {result.roi.toFixed(1)}%
            </span>
          </div>
          {/* Mini progress bar */}
          <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                result.roi >= 50 ? 'bg-emerald-500' : result.roi > 0 ? 'bg-brand-500' : 'bg-rose-500'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, result.roi))}%` }}
            />
          </div>
        </div>

        {/* Total eBay Fees */}
        <div className="p-3.5 bg-slate-50 dark:bg-slate-850/80 rounded-xl border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Total eBay Fees
          </span>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-lg sm:text-xl font-bold font-mono text-purple-600 dark:text-purple-400">
              {formatCurrency(result.totalFees, input.region)}
            </span>
          </div>
          <span className="text-[10px] text-slate-400 mt-1 truncate">
            {((result.totalFees / result.totalRevenue) * 100).toFixed(1)}% of revenue
          </span>
        </div>

        {/* Break-Even Sold Price */}
        <div className="p-3.5 bg-brand-50/50 dark:bg-brand-950/40 rounded-xl border border-brand-200/80 dark:border-brand-800/60 flex flex-col justify-between">
          <span className="text-[11px] font-semibold text-brand-700 dark:text-brand-300">
            Break-Even Price
          </span>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-lg sm:text-xl font-bold font-mono text-brand-700 dark:text-brand-300">
              {formatCurrency(result.breakEvenPrice, input.region)}
            </span>
          </div>
          <span className="text-[10px] text-brand-600/80 dark:text-brand-400/80 mt-1 truncate">
            Min. price for $0 profit
          </span>
        </div>
      </div>

      {/* Visual Proportion Chart (Segmented Horizontal Bar & Donut) */}
      <div className="p-4 bg-slate-50 dark:bg-slate-850/60 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PieChart className="w-4 h-4 text-brand-500" />
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Visual Revenue Distribution
            </span>
          </div>

          <div className="flex items-center bg-slate-200 dark:bg-slate-800 rounded-lg p-0.5 text-xs">
            <button
              onClick={() => setChartView('bar')}
              className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                chartView === 'bar'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Bar View
            </button>
            <button
              onClick={() => setChartView('donut')}
              className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                chartView === 'donut'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Donut View
            </button>
          </div>
        </div>

        {chartView === 'bar' ? (
          <div className="space-y-3">
            {/* Horizontal segmented bar - ONLY non-zero segments */}
            <div className="w-full h-8 bg-slate-200 dark:bg-slate-750 rounded-xl overflow-hidden flex p-1 gap-1 shadow-inner">
              {activeSegments.length === 0 ? (
                <div className="w-full h-full flex items-center justify-center text-[11px] text-slate-400">
                  No active costs
                </div>
              ) : (
                activeSegments.map((seg) => (
                  <div
                    key={seg.id}
                    className={`h-full ${seg.color} rounded-lg transition-all duration-500 hover:opacity-90 cursor-pointer`}
                    style={{ width: `${Math.max(4, seg.pct)}%` }}
                    title={`${seg.label}: ${formatCurrency(seg.value, input.region)} (${seg.pct.toFixed(1)}%)`}
                  />
                ))
              )}
            </div>

            {/* Legend - ONLY non-zero active segments */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs">
              {activeSegments.map((seg) => (
                <div key={seg.id} className="flex items-center gap-1.5">
                  <span className={`w-3 h-3 rounded-full ${seg.color} shrink-0`} />
                  <span className="text-slate-600 dark:text-slate-400">
                    {seg.label}: <strong className="text-slate-900 dark:text-slate-200">{seg.pct.toFixed(0)}%</strong>
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Donut View */
          <div className="py-2 flex flex-col sm:flex-row items-center justify-around gap-4">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                {/* Background Ring */}
                <circle
                  cx="18"
                  cy="18"
                  r="15.915"
                  fill="transparent"
                  stroke="currentColor"
                  strokeWidth="4"
                  className="text-slate-200 dark:text-slate-800"
                />
                {/* Active non-zero segments */}
                {activeSegments.map((seg) => {
                  const offset = cumulativeDonutOffset;
                  cumulativeDonutOffset += seg.pct;
                  return (
                    <circle
                      key={seg.id}
                      cx="18"
                      cy="18"
                      r="15.915"
                      fill="transparent"
                      stroke={seg.hex}
                      strokeWidth="4"
                      strokeDasharray={`${seg.pct} ${100 - seg.pct}`}
                      strokeDashoffset={`-${offset}`}
                    />
                  );
                })}
              </svg>
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400">Margin</span>
                <span className="text-sm font-extrabold font-mono text-slate-800 dark:text-slate-100">
                  {result.profitMargin.toFixed(0)}%
                </span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              {activeSegments.map((seg) => (
                <div key={seg.id} className="flex items-center justify-between gap-6">
                  <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                    <span className={`w-2.5 h-2.5 rounded-full ${seg.color}`} />
                    {seg.label}:
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                    {formatCurrency(seg.value, input.region)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Itemized Fee Breakdown Accordion */}
      <div className="border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setIsBreakdownOpen(!isBreakdownOpen)}
          className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-850/80 text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <span>Itemized Fee Breakdown</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-200 dark:bg-slate-700 font-mono font-semibold">
              {result.breakdowns.length} items
            </span>
          </span>
          {isBreakdownOpen ? (
            <ChevronUp className="w-4 h-4 text-slate-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {isBreakdownOpen && (
          <div className="p-4 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
            {result.breakdowns.map((item) => (
              <div key={item.id} className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-2">
                <div className="flex flex-col">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <span>{item.label}</span>
                    {item.rateStr && (
                      <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold">
                        {item.rateStr}
                      </span>
                    )}
                  </span>
                  {item.info && (
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.info}
                    </span>
                  )}
                </div>
                <span
                  className={`font-mono font-bold shrink-0 text-sm ${
                    item.isDiscount
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {item.isDiscount ? '-' : ''}
                  {formatCurrency(Math.abs(item.amount), input.region)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Compare Regions Prompt Button */}
      <button
        type="button"
        onClick={onOpenCompare}
        className="w-full py-2.5 px-4 rounded-xl border border-dashed border-brand-300 dark:border-brand-800 hover:border-brand-500 bg-brand-50/40 dark:bg-brand-950/20 text-xs font-semibold text-brand-700 dark:text-brand-300 flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <Scale className="w-4 h-4" />
        <span>Compare same numbers across 2 eBay Regions (e.g. US vs UK)</span>
      </button>
    </div>
  );
};
