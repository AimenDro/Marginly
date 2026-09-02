import React, { useState, useRef, useEffect } from 'react';
import { RegionId } from '../types';
import { REGIONS } from '../data/ebayRates';
import { FlagIcon } from './FlagIcon';
import { Moon, Sun, History, Scale, Sparkles, CheckCircle2, ChevronDown, Check } from 'lucide-react';

interface HeaderProps {
  currentRegion: RegionId;
  onSelectRegion: (region: RegionId) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenHistory: () => void;
  historyCount: number;
  onOpenCompare: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRegion,
  onSelectRegion,
  darkMode,
  onToggleDarkMode,
  onOpenHistory,
  historyCount,
  onOpenCompare,
}) => {
  const [isRegionOpen, setIsRegionOpen] = useState(false);
  const regionDropdownRef = useRef<HTMLDivElement>(null);

  const activeRegion = REGIONS[currentRegion] || REGIONS.US;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (regionDropdownRef.current && !regionDropdownRef.current.contains(e.target as Node)) {
        setIsRegionOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (rId: RegionId) => {
    onSelectRegion(rId);
    setIsRegionOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Logo & Badges */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 via-brand-500 to-indigo-400 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
                  Fee<span className="text-brand-600 dark:text-brand-400">Vibe</span>
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20">
                  FREE & INSTANT
                </span>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">
                eBay Seller Profit Calculator
              </span>
            </div>
          </div>

          {/* Updated Badge */}
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 shadow-sm">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Updated Sep 2026</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Custom Region Dropdown Menu with SVG Flags */}
          <div className="relative" ref={regionDropdownRef}>
            <button
              type="button"
              onClick={() => setIsRegionOpen(!isRegionOpen)}
              className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-semibold rounded-lg shadow-xs transition-colors"
              aria-expanded={isRegionOpen}
              aria-label="Select Region"
            >
              <FlagIcon region={currentRegion} size="sm" />
              <span className="font-bold">{activeRegion.name}</span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                ({activeRegion.currencySymbol})
              </span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isRegionOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu Options */}
            {isRegionOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden z-50 animate-fade-in p-1.5 divide-y divide-slate-100 dark:divide-slate-800">
                <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Select eBay Marketplace
                </div>
                <div className="pt-1 space-y-0.5">
                  {(Object.keys(REGIONS) as RegionId[]).map((rId) => {
                    const r = REGIONS[rId];
                    const isSelected = currentRegion === rId;
                    return (
                      <button
                        key={rId}
                        type="button"
                        onClick={() => handleSelect(rId)}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                          isSelected
                            ? 'bg-brand-50 dark:bg-brand-950/70 text-brand-700 dark:text-brand-300'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <FlagIcon region={rId} size="md" />
                          <span className="truncate">{r.name}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold">
                            {r.currencySymbol} {r.currencyCode}
                          </span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Compare Regions Button */}
          <button
            onClick={onOpenCompare}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 transition-colors"
            title="Compare fees across 2 regions"
          >
            <Scale className="w-4 h-4 text-brand-500" />
            <span className="hidden sm:inline">Compare Regions</span>
          </button>

          {/* History Drawer Button */}
          <button
            onClick={onOpenHistory}
            className="relative p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 transition-colors"
            title="View Calculation History"
            aria-label="History"
          >
            <History className="w-4 h-4" />
            {historyCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white shadow-sm">
                {historyCount}
              </span>
            )}
          </button>

          {/* Dark Mode Toggle */}
          <button
            onClick={onToggleDarkMode}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 transition-colors"
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>
        </div>
      </div>
    </header>
  );
};
