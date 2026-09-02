import React, { useState } from 'react';
import { RegionPageContent } from '../data/regionContent';
import { RegionId } from '../types';
import { REGIONS } from '../data/ebayRates';
import { FlagIcon } from './FlagIcon';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Lightbulb,
  ArrowRight,
  Calculator,
  Store,
  Award,
} from 'lucide-react';

interface RegionalContentSectionProps {
  content: RegionPageContent;
  onNavigateRegion: (regionId: RegionId) => void;
}

export const RegionalContentSection: React.FC<RegionalContentSectionProps> = ({
  content,
  onNavigateRegion,
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex(openFaqIndex === idx ? null : idx);
  };

  const otherRegions = (Object.keys(REGIONS) as RegionId[]).filter(
    (r) => r !== content.regionId
  );

  return (
    <article className="mt-12 space-y-12 max-w-5xl mx-auto px-4 text-slate-800 dark:text-slate-200">
      {/* 1. Page Title & Intro Overview */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-md space-y-4">
        <div className="flex items-center gap-2.5">
          <FlagIcon region={content.regionId} size="lg" />
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            {REGIONS[content.regionId]?.name} Seller Guide & Rates
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {content.h1}
        </h2>

        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {content.introText}
        </p>
      </section>

      {/* 2. How eBay [Region] Fees Work */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-md space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-100 dark:bg-brand-950 flex items-center justify-center text-brand-600 dark:text-brand-400">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              {content.howFeesWork.heading}
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Official Managed Payments Fee Structure
            </span>
          </div>
        </div>

        <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {content.howFeesWork.content.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        <ul className="grid grid-cols-1 gap-3 pt-2">
          {content.howFeesWork.bulletPoints.map((bp, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>{bp}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. Worked Step-by-Step Example Card */}
      <section className="bg-gradient-to-br from-brand-50/60 via-purple-50/30 to-indigo-50/40 dark:from-brand-950/40 dark:via-purple-950/20 dark:to-indigo-950/30 rounded-2xl p-6 sm:p-8 border border-brand-200 dark:border-brand-800/80 shadow-md space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-md shadow-brand-500/25">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              {content.workedExample.title}
            </h3>
            <span className="text-xs text-brand-700 dark:text-brand-300 font-medium">
              Real-World Mathematical Walkthrough
            </span>
          </div>
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {content.workedExample.scenarioText}
        </p>

        {/* 2 Result Comparison Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {/* Column A: Card 1 */}
          <div className="p-4 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-brand-200/80 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                {content.workedExample.card1.title}
              </span>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                  content.workedExample.card1.badgeType === 'emerald'
                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                    : content.workedExample.card1.badgeType === 'brand'
                    ? 'bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {content.workedExample.card1.badge}
              </span>
            </div>
            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex justify-between">
                <span>Total Revenue:</span>
                <strong className="text-slate-900 dark:text-white">{content.workedExample.card1.revenue}</strong>
              </div>
              <div className="flex justify-between">
                <span>Total Direct Costs:</span>
                <strong className="text-slate-900 dark:text-white">{content.workedExample.card1.costs}</strong>
              </div>
              <div className="flex justify-between">
                <span>Total eBay Fees:</span>
                <strong className="text-purple-600 dark:text-purple-400">{content.workedExample.card1.fees}</strong>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-baseline">
                <span className="font-semibold text-slate-800 dark:text-slate-200">Net Take-Home:</span>
                <span className="text-base font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                  {content.workedExample.card1.netProfit}
                </span>
              </div>
              <span className="block text-[11px] text-emerald-700 dark:text-emerald-300 text-right font-medium">
                {content.workedExample.card1.margin}
              </span>
            </div>
          </div>

          {/* Column B: Card 2 */}
          <div className="p-4 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-brand-200/80 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                {content.workedExample.card2.title}
              </span>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                  content.workedExample.card2.badgeType === 'emerald'
                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                    : content.workedExample.card2.badgeType === 'brand'
                    ? 'bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {content.workedExample.card2.badge}
              </span>
            </div>
            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex justify-between">
                <span>Total Revenue:</span>
                <strong className="text-slate-900 dark:text-white">{content.workedExample.card2.revenue}</strong>
              </div>
              <div className="flex justify-between">
                <span>Total Direct Costs:</span>
                <strong className="text-slate-900 dark:text-white">{content.workedExample.card2.costs}</strong>
              </div>
              <div className="flex justify-between">
                <span>Total eBay Fees:</span>
                <strong className="text-purple-600 dark:text-purple-400">{content.workedExample.card2.fees}</strong>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-baseline">
                <span className="font-semibold text-slate-800 dark:text-slate-200">Net Take-Home:</span>
                <span className="text-base font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                  {content.workedExample.card2.netProfit}
                </span>
              </div>
              <span className="block text-[11px] text-slate-500 text-right font-medium">
                {content.workedExample.card2.margin}
              </span>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400 italic pt-1">
          {content.workedExample.takeaway}
        </p>
      </section>

      {/* 4. Store Subscriptions & Top Rated Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Store Subscriptions */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-md space-y-4">
          <div className="flex items-center gap-2.5">
            <Store className="w-5 h-5 text-brand-500" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {content.storeSavings.heading}
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {content.storeSavings.description}
          </p>
          <div className="space-y-2 pt-1">
            {content.storeSavings.tiers.map((tier, idx) => (
              <div
                key={idx}
                className="p-3 rounded-lg bg-slate-50 dark:bg-slate-850/60 border border-slate-200/70 dark:border-slate-800 text-xs flex items-center justify-between"
              >
                <div>
                  <strong className="text-slate-900 dark:text-slate-100 block">{tier.name}</strong>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">{tier.bestFor}</span>
                </div>
                <span className="font-mono font-semibold text-brand-600 dark:text-brand-400 text-[11px] bg-brand-50 dark:bg-brand-950/60 px-2 py-1 rounded border border-brand-200/60 dark:border-brand-800">
                  {tier.discountText}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Top Rated Status */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-md space-y-4">
          <div className="flex items-center gap-2.5">
            <Award className="w-5 h-5 text-amber-500" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {content.topRatedInfo.heading}
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {content.topRatedInfo.description}
          </p>
          <div className="space-y-2 pt-1">
            {content.topRatedInfo.qualificationRules.map((rule, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                <span>{rule}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 5. 5 Tips to Reduce Selling Fees */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-md space-y-4">
        <div className="flex items-center gap-2.5">
          <Lightbulb className="w-5 h-5 text-amber-500" />
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
            Tips to Reduce Your eBay {REGIONS[content.regionId]?.name} Fees
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {content.tipsToReduceFees.map((tip, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
            >
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100 mb-1">
                <span className="w-5 h-5 rounded-full bg-brand-100 dark:bg-brand-900 text-brand-700 dark:text-brand-300 flex items-center justify-center text-xs">
                  {idx + 1}
                </span>
                <span>Pro Seller Strategy</span>
              </div>
              <p>{tip}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Region-Specific FAQ Section with Schema Support */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-md space-y-6">
        <div className="flex items-center gap-2.5">
          <HelpCircle className="w-5 h-5 text-brand-500" />
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Frequently Asked Questions (eBay {REGIONS[content.regionId]?.name})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Clear answers to common regional selling questions
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {content.faqs.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={idx} className="py-4 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  className="w-full flex items-center justify-between text-left gap-4 font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 hover:text-brand-600 transition-colors"
                >
                  <span>{faq.question}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-brand-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <p className="mt-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed animate-fade-in">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. Internal Cross-Region Navigation Links */}
      <section className="bg-slate-100 dark:bg-slate-850/80 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 text-center space-y-4">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
          Compare eBay Selling Fees Across Other Major Marketplaces
        </h4>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {otherRegions.map((rId) => {
            const r = REGIONS[rId];
            return (
              <button
                key={rId}
                onClick={() => onNavigateRegion(rId)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200/90 dark:border-slate-700 hover:border-brand-500 hover:text-brand-600 transition-all shadow-xs cursor-pointer"
              >
                <FlagIcon region={rId} size="md" />
                <span>eBay {r.name} Calculator</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
            );
          })}
        </div>
      </section>
    </article>
  );
};
