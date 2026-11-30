import React, { useState } from 'react';
import { REGIONS } from '../data/ebayRates';
import { RegionId } from '../types';
import { FlagIcon } from './FlagIcon';
import { ShieldCheck, ExternalLink, ChevronDown, ChevronUp, BookOpen, CheckCircle2 } from 'lucide-react';

interface TrustAndSourcesSectionProps {
  currentRegion: RegionId;
}

export const TrustAndSourcesSection: React.FC<TrustAndSourcesSectionProps> = ({ currentRegion }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section className="max-w-5xl mx-auto px-4 mt-8">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Toggle Button */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full px-5 py-4 flex items-center justify-between bg-slate-50/70 dark:bg-slate-850/60 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <span>How FeeVibe Calculates Your eBay Fees</span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-800">
                  <CheckCircle2 className="w-3 h-3" /> Based on Published eBay Rates
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Direct links to official eBay Seller Center fee tables and rate schedules
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="hidden sm:inline">{isOpen ? 'Hide verification' : 'View official sources'}</span>
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {/* Collapsible Content */}
        {isOpen && (
          <div className="p-5 sm:p-6 border-t border-slate-100 dark:border-slate-800 space-y-5 text-xs sm:text-sm animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {(Object.keys(REGIONS) as RegionId[]).map((rId) => {
                const reg = REGIONS[rId];
                const isCurrent = currentRegion === rId;
                return (
                  <a
                    key={rId}
                    href={reg.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between group ${
                      isCurrent
                        ? 'bg-brand-50/50 dark:bg-brand-950/40 border-brand-300 dark:border-brand-700 shadow-sm'
                        : 'bg-slate-50/50 dark:bg-slate-850/40 border-slate-200 dark:border-slate-800 hover:border-brand-400'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                          <FlagIcon region={rId} size="sm" />
                          <span>{reg.name}</span>
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-brand-500" />
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                        {reg.sourceName}
                      </p>
                    </div>
                    <div className="pt-2 text-[10px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Last verified: {reg.lastVerified}</span>
                    </div>
                  </a>
                );
              })}
            </div>

            <div className="p-4 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-300 space-y-2">
              <h4 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-brand-500" />
                <span>Our Accuracy Commitment</span>
              </h4>
              <p className="leading-relaxed">
                Fee estimates include adjustments for Store subscription tier (per-category store rates for Basic+ stores), Top Rated Plus seller discount (10% off FVF percentage), and Promoted Listings ad rate, based on eBay's published policies as of September 2026. Below Standard seller penalties are approximate — please verify your exact rate in eBay Seller Hub.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
