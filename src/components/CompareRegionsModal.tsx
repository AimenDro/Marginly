import React, { useState } from 'react';
import { CalculationInput, RegionId } from '../types';
import { REGIONS, CATEGORIES_BY_REGION } from '../data/ebayRates';
import { calculateEbayFees, formatCurrency } from '../utils/calculator';
import { FlagIcon } from './FlagIcon';
import { Scale, X } from 'lucide-react';

interface CompareRegionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  baseInput: CalculationInput;
}

export const CompareRegionsModal: React.FC<CompareRegionsModalProps> = ({
  isOpen,
  onClose,
  baseInput,
}) => {
  const [regionA, setRegionA] = useState<RegionId>(baseInput.region);
  const [regionB, setRegionB] = useState<RegionId>(baseInput.region === 'US' ? 'UK' : 'US');

  if (!isOpen) return null;

  // Compute results for region A
  const catA = CATEGORIES_BY_REGION[regionA][0]?.id || 'most-categories';
  const inputA: CalculationInput = {
    ...baseInput,
    region: regionA,
    categoryId: CATEGORIES_BY_REGION[regionA].find((c) => c.id === baseInput.categoryId)?.id || catA,
    sellerType: regionA === 'UK' || regionA === 'DE' ? 'private' : 'standard',
  };
  const resultA = calculateEbayFees(inputA);

  // Compute results for region B
  const catB = CATEGORIES_BY_REGION[regionB][0]?.id || 'most-categories';
  const inputB: CalculationInput = {
    ...baseInput,
    region: regionB,
    categoryId: CATEGORIES_BY_REGION[regionB].find((c) => c.id === baseInput.categoryId)?.id || catB,
    sellerType: regionB === 'UK' || regionB === 'DE' ? 'private' : 'standard',
  };
  const resultB = calculateEbayFees(inputB);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-100 dark:bg-brand-950 flex items-center justify-center text-brand-600">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Side-by-Side Region Comparison
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Compare fees and profit for the same product across different eBay marketplaces
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Region Pickers */}
        <div className="p-6 overflow-y-auto space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Region A */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850/60 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  Region 1
                </label>
                <div className="flex items-center gap-1.5">
                  <FlagIcon region={regionA} size="sm" />
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{REGIONS[regionA].name}</span>
                </div>
              </div>

              <select
                value={regionA}
                onChange={(e) => setRegionA(e.target.value as RegionId)}
                className="w-full p-2.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm font-semibold text-slate-900 dark:text-slate-100 cursor-pointer"
              >
                {(Object.keys(REGIONS) as RegionId[]).map((r) => (
                  <option key={r} value={r}>
                    {REGIONS[r].name} ({REGIONS[r].currencySymbol} {REGIONS[r].currencyCode})
                  </option>
                ))}
              </select>

              {/* Summary Card A */}
              <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex justify-between items-center text-xs text-slate-500">
                  <span>Net Profit:</span>
                  <span
                    className={`font-mono font-bold text-base ${
                      resultA.netProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                    }`}
                  >
                    {formatCurrency(resultA.netProfit, regionA)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs text-slate-500">
                  <span>Profit Margin:</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                    {resultA.profitMargin.toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs text-slate-500">
                  <span>Total eBay Fees:</span>
                  <span className="font-mono font-semibold text-purple-600 dark:text-purple-400">
                    {formatCurrency(resultA.totalFees, regionA)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs text-slate-500">
                  <span>Break-Even Price:</span>
                  <span className="font-mono font-semibold text-brand-600 dark:text-brand-400">
                    {formatCurrency(resultA.breakEvenPrice, regionA)}
                  </span>
                </div>
              </div>
            </div>

            {/* Region B */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850/60 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  Region 2
                </label>
                <div className="flex items-center gap-1.5">
                  <FlagIcon region={regionB} size="sm" />
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{REGIONS[regionB].name}</span>
                </div>
              </div>

              <select
                value={regionB}
                onChange={(e) => setRegionB(e.target.value as RegionId)}
                className="w-full p-2.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm font-semibold text-slate-900 dark:text-slate-100 cursor-pointer"
              >
                {(Object.keys(REGIONS) as RegionId[]).map((r) => (
                  <option key={r} value={r}>
                    {REGIONS[r].name} ({REGIONS[r].currencySymbol} {REGIONS[r].currencyCode})
                  </option>
                ))}
              </select>

              {/* Summary Card B */}
              <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex justify-between items-center text-xs text-slate-500">
                  <span>Net Profit:</span>
                  <span
                    className={`font-mono font-bold text-base ${
                      resultB.netProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                    }`}
                  >
                    {formatCurrency(resultB.netProfit, regionB)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs text-slate-500">
                  <span>Profit Margin:</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                    {resultB.profitMargin.toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs text-slate-500">
                  <span>Total eBay Fees:</span>
                  <span className="font-mono font-semibold text-purple-600 dark:text-purple-400">
                    {formatCurrency(resultB.totalFees, regionB)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs text-slate-500">
                  <span>Break-Even Price:</span>
                  <span className="font-mono font-semibold text-brand-600 dark:text-brand-400">
                    {formatCurrency(resultB.breakEvenPrice, regionB)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Key Insights Callout */}
          <div className="p-4 rounded-xl bg-brand-50 dark:bg-brand-950/40 border border-brand-200 dark:border-brand-800/60 text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
            <h4 className="font-bold text-brand-900 dark:text-brand-200 flex items-center gap-1.5">
              <span>💡 Regional Fee Highlights</span>
            </h4>
            <p>
              • <strong>UK & Germany (DE)</strong>: Private individual sellers enjoy <strong>0% Final Value Fees</strong>.
            </p>
            <p>
              • <strong>US & Canada</strong>: Store subscriptions reduce category commissions (e.g. 13.25% down to 9.35% for Tech).
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 dark:bg-slate-850/80 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-brand-600 text-white hover:bg-brand-700 transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
