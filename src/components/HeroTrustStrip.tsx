import React from 'react';
import { RegionId } from '../types';
import { REGIONS } from '../data/ebayRates';
import { FlagIcon } from './FlagIcon';
import { ShieldCheck, Users, Zap, Sparkles } from 'lucide-react';

interface HeroTrustStripProps {
  currentRegion: RegionId;
  onSelectRegion: (region: RegionId) => void;
}

export const HeroTrustStrip: React.FC<HeroTrustStripProps> = ({
  currentRegion,
  onSelectRegion,
}) => {
  return (
    <section className="relative pt-6 pb-4 sm:pt-10 sm:pb-6 overflow-hidden">
      {/* Background Subtle Gradient Blobs */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-5xl h-44 bg-gradient-to-r from-brand-500/10 via-indigo-500/10 to-purple-500/10 blur-3xl -z-10 rounded-full pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 text-center">
        {/* Top Mini Tag */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 border border-brand-200/80 dark:border-brand-800/60 shadow-sm mb-4">
          <Sparkles className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
          <span>The Next-Gen eBay Seller Profit Tool</span>
          <span className="text-brand-300 dark:text-brand-600">•</span>
          <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">Sep 2026 Rates</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
          Calculate exact eBay fees &{' '}
          <span className="bg-gradient-to-r from-brand-600 via-purple-600 to-indigo-500 bg-clip-text text-transparent">
            maximize real profit
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
          No generic tables or outdated math. Instant visual breakdown of Final Value Fees, store discounts, ad rates, and break-even price.
        </p>

        {/* Region Selection Section with SVG Flags beside name */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {(Object.keys(REGIONS) as RegionId[]).map((rId) => {
            const r = REGIONS[rId];
            const isSelected = currentRegion === rId;
            return (
              <button
                key={rId}
                onClick={() => onSelectRegion(rId)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-150 ${
                  isSelected
                    ? 'bg-brand-600 text-white shadow-md shadow-brand-500/25 ring-2 ring-brand-500/50 scale-105'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-brand-400 hover:bg-slate-50 dark:hover:bg-slate-850 shadow-xs'
                }`}
              >
                <FlagIcon region={rId} size="md" />
                <span>{r.name}</span>
                <span className={`text-xs px-1.5 py-0.5 rounded font-mono font-bold ${isSelected ? 'bg-brand-700/70 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                  {r.currencySymbol}
                </span>
              </button>
            );
          })}
        </div>

        {/* Trust Badges Strip */}
        <div className="mt-6 pt-5 border-t border-slate-200/60 dark:border-slate-800/60 flex flex-wrap items-center justify-center gap-y-2 gap-x-6 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Based on Published eBay Rates</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-brand-500 shrink-0" />
            <span>Free Forever • No Sign-up Required</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Real-time Visual Analytics</span>
          </div>
        </div>
      </div>
    </section>
  );
};
