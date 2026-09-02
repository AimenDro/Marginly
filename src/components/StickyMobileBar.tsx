import React from 'react';
import { CalculationResult, CalculationInput } from '../types';
import { formatCurrency } from '../utils/calculator';
import { Sparkles, Loader2 } from 'lucide-react';

interface StickyMobileBarProps {
  onCalculate: () => void;
  isCalculating: boolean;
  result: CalculationResult | null;
  input: CalculationInput;
  hasCalculated: boolean;
}

export const StickyMobileBar: React.FC<StickyMobileBarProps> = ({
  onCalculate,
  isCalculating,
  result,
  input,
  hasCalculated,
}) => {
  const isProfit = result ? result.netProfit >= 0 : true;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 p-3 px-4 flex items-center justify-between gap-3 shadow-2xl">
      {hasCalculated && result && result.totalRevenue > 0 ? (
        <div className="flex flex-col">
          <span className="text-[10px] font-bold uppercase text-slate-400">Net Profit</span>
          <span
            className={`font-mono font-extrabold text-lg leading-tight ${
              isProfit ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'
            }`}
          >
            {isProfit ? '+' : ''}
            {formatCurrency(result.netProfit, input.region)}
          </span>
        </div>
      ) : (
        <div className="flex flex-col">
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">FeeVibe</span>
          <span className="text-[10px] text-slate-500">Live Profit Calculator</span>
        </div>
      )}

      <button
        type="button"
        onClick={onCalculate}
        disabled={isCalculating}
        className="flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl font-bold text-xs text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-500/20 active:scale-95 transition-all disabled:opacity-75"
      >
        {isCalculating ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Calculating...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-3.5 h-3.5 text-brand-200" />
            <span>Recalculate</span>
          </>
        )}
      </button>
    </div>
  );
};
