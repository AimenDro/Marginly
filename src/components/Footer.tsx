import React from 'react';
import { Sparkles, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-950/60 transition-colors pb-20 md:pb-12 pt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-center sm:text-left">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-lg text-slate-900 dark:text-white">
              Fee<span className="text-brand-500">Vibe</span>
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500">
              • Accurate eBay Seller Fee Calculator
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800/60">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Last rate verification: September 2026</span>
          </div>
        </div>

        <div className="border-t border-slate-100 dark:border-slate-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p className="max-w-2xl text-[11px] leading-relaxed">
            Disclaimer: FeeVibe is an independent analytics tool designed to assist sellers. Fee computations are estimates based on published eBay rate cards and do not guarantee final eBay invoice amounts. eBay is a registered trademark of eBay Inc.
          </p>

          <p className="text-[11px] shrink-0 flex items-center gap-1">
            Built with precision for eBay Sellers
          </p>
        </div>
      </div>
    </footer>
  );
};
