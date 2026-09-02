import { useState, useEffect, useRef, useCallback } from 'react';
import { CalculationInput, CalculationResult, HistoryItem, RegionId } from './types';
import { REGIONS, CATEGORIES_BY_REGION } from './data/ebayRates';
import { REGION_SEO_DATA } from './data/regionContent';
import { calculateEbayFees } from './utils/calculator';
import { Header } from './components/Header';
import { HeroTrustStrip } from './components/HeroTrustStrip';
import { CalculatorForm } from './components/CalculatorForm';
import { ResultPanel } from './components/ResultPanel';
import { CompareRegionsModal } from './components/CompareRegionsModal';
import { HistoryDrawer } from './components/HistoryDrawer';
import { TrustAndSourcesSection } from './components/TrustAndSourcesSection';
import { RegionalContentSection } from './components/RegionalContentSection';
import { SEOHead } from './components/SEOHead';
import { StickyMobileBar } from './components/StickyMobileBar';
import { Footer } from './components/Footer';
import { FlagIcon } from './components/FlagIcon';
import { ArrowRight, ShieldCheck, Zap, Globe2 } from 'lucide-react';

const STORAGE_KEY_HISTORY = 'feevibe_calc_history_v1';
const STORAGE_KEY_THEME = 'feevibe_theme';

function getRegionFromPath(): RegionId {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (path === 'uk') return 'UK';
  if (path === 'us') return 'US';
  if (path === 'ca') return 'CA';
  if (path === 'au') return 'AU';
  if (path === 'de') return 'DE';
  return 'UK'; // Pre-selected UK per user prompt
}

export function App() {
  // Dark mode setup
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_THEME);
    if (saved !== null) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem(STORAGE_KEY_THEME, 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem(STORAGE_KEY_THEME, 'light');
    }
  }, [darkMode]);

  const initialRegion = getRegionFromPath();
  const initialSellerType = initialRegion === 'UK' || initialRegion === 'DE' ? 'private' : 'standard';

  // Main input state
  const [input, setInput] = useState<CalculationInput>({
    region: initialRegion,
    categoryId: CATEGORIES_BY_REGION[initialRegion][0]?.id || 'most-categories',
    sellerType: initialSellerType,
    storeSubscription: 'none',
    sellerLevel: 'above_standard',
    soldPrice: 100.0,
    shippingCharged: 10.0,
    itemCost: 50.0,
    shippingCost: 10.0,
    adRatePercent: 0,
    otherCosts: 0.0,
    international: false,
    isBulk: false,
    bulkQuantity: 10,
    includeSalesTax: false,
    salesTaxMethod: 'percent',
    salesTaxAmount: 0,
  });

  const [autoCalculate, setAutoCalculate] = useState<boolean>(true);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);
  const [result, setResult] = useState<CalculationResult | null>(() => calculateEbayFees(input));
  const [hasCalculated, setHasCalculated] = useState<boolean>(true);

  // History state
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_HISTORY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Modal drawers
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  // Debounce ref for auto calculate
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const calculatorRef = useRef<HTMLDivElement>(null);

  const scrollToCalculator = useCallback(() => {
    setTimeout(() => {
      if (calculatorRef.current) {
        const yOffset = -75; // Account for sticky navbar header
        const y = calculatorRef.current.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }, 50);
  }, []);

  const runCalculation = useCallback((currentInput: CalculationInput) => {
    const res = calculateEbayFees(currentInput);
    setResult(res);
    setHasCalculated(true);
  }, []);

  // Handle input changes
  const handleInputChange = (newInput: CalculationInput) => {
    setInput(newInput);

    if (autoCalculate) {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = setTimeout(() => {
        runCalculation(newInput);
      }, 350);
    }
  };

  // Explicit calculate button with micro-loading delay for feedback
  const handleManualCalculate = () => {
    setIsCalculating(true);
    setTimeout(() => {
      runCalculation(input);
      setIsCalculating(false);
    }, 300);
  };

  const handleReset = () => {
    const defaultCat = CATEGORIES_BY_REGION[input.region][0]?.id || 'most-categories';
    const resetInput: CalculationInput = {
      region: input.region,
      categoryId: defaultCat,
      sellerType: input.region === 'UK' || input.region === 'DE' ? 'private' : 'standard',
      storeSubscription: 'none',
      sellerLevel: 'above_standard',
      soldPrice: 0,
      shippingCharged: 0,
      itemCost: 0,
      shippingCost: 0,
      adRatePercent: 0,
      otherCosts: 0,
      international: false,
      isBulk: false,
      bulkQuantity: 10,
      includeSalesTax: false,
      salesTaxMethod: 'percent',
      salesTaxAmount: 0,
    };
    setInput(resetInput);
    setResult(calculateEbayFees(resetInput));
  };

  const handleRegionChange = (newRegion: RegionId) => {
    const cats = CATEGORIES_BY_REGION[newRegion] || CATEGORIES_BY_REGION.US;
    const defaultCat = cats[0]?.id || 'most-categories';
    const defaultSellerType = newRegion === 'UK' || newRegion === 'DE' ? 'private' : 'standard';

    const updated: CalculationInput = {
      ...input,
      region: newRegion,
      categoryId: defaultCat,
      sellerType: defaultSellerType,
    };
    setInput(updated);
    runCalculation(updated);
    scrollToCalculator();
  };

  const navigateToRegion = (newRegion: RegionId) => {
    const newPath = `/${newRegion.toLowerCase()}`;
    if (window.location.pathname !== newPath) {
      window.history.pushState({}, '', newPath);
    }
    handleRegionChange(newRegion);
  };

  // Listen for browser Back/Forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const r = getRegionFromPath();
      handleRegionChange(r);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Save to history
  const handleSaveToHistory = () => {
    if (!result) return;
    const item: HistoryItem = {
      id: `calc-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: Date.now(),
      title: `${input.region} - ${REGIONS[input.region]?.name}`,
      input: { ...input },
      result: { ...result },
    };

    const updated = [item, ...historyItems.slice(0, 29)];
    setHistoryItems(updated);
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(updated));
  };

  const handleDeleteHistoryItem = (id: string) => {
    const updated = historyItems.filter((i) => i.id !== id);
    setHistoryItems(updated);
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(updated));
  };

  const handleClearHistory = () => {
    setHistoryItems([]);
    localStorage.removeItem(STORAGE_KEY_HISTORY);
  };

  const activeSeoContent = REGION_SEO_DATA[input.region] || REGION_SEO_DATA.UK;
  const isHomepage = window.location.pathname === '/' || window.location.pathname === '';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      {/* Dynamic SEO Meta Tags & JSON-LD Schemas */}
      <SEOHead content={activeSeoContent} />

      {/* Navigation Header */}
      <Header
        currentRegion={input.region}
        onSelectRegion={navigateToRegion}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        historyCount={historyItems.length}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenCompare={() => setIsCompareOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 pb-16">
        {/* Hero Banner with Region Selector */}
        <HeroTrustStrip
          currentRegion={input.region}
          onSelectRegion={navigateToRegion}
        />

        {/* Calculator Grid Container */}
        <div ref={calculatorRef} className="max-w-6xl mx-auto px-4 sm:px-6 scroll-mt-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Form Inputs */}
            <div className="lg:col-span-6 xl:col-span-5">
              <CalculatorForm
                input={input}
                onChangeInput={handleInputChange}
                onCalculate={handleManualCalculate}
                onReset={handleReset}
                isCalculating={isCalculating}
                autoCalculate={autoCalculate}
                onToggleAutoCalculate={setAutoCalculate}
              />
            </div>

            {/* Right Column: Visual Result Analytics */}
            <div className="lg:col-span-6 xl:col-span-7">
              <ResultPanel
                result={result}
                input={input}
                onSaveToHistory={handleSaveToHistory}
                onOpenCompare={() => setIsCompareOpen(true)}
                hasCalculated={hasCalculated}
              />
            </div>
          </div>
        </div>

        {/* Homepage Regional Cards & Overview (When on root /) */}
        {isHomepage && (
          <section className="mt-14 max-w-5xl mx-auto px-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-md space-y-6">
              <div className="text-center max-w-2xl mx-auto space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                  Global Marketplace Coverage
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  Select Your eBay Region for Exact Official Rates
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  FeeVibe supports 5 major eBay marketplaces with dedicated calculation engines matching regional tax laws, seller initiatives, and store discounts.
                </p>
              </div>

              {/* 5 Region Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 pt-2">
                {(Object.keys(REGIONS) as RegionId[]).map((rId) => {
                  const r = REGIONS[rId];
                  const isSelected = input.region === rId;
                  return (
                    <button
                      key={rId}
                      onClick={() => navigateToRegion(rId)}
                      className={`p-4 rounded-xl border text-left flex flex-col justify-between transition-all hover:scale-[1.02] cursor-pointer ${
                        isSelected
                          ? 'bg-brand-50/70 dark:bg-brand-950/40 border-brand-500 ring-2 ring-brand-500/20'
                          : 'bg-slate-50 dark:bg-slate-850/60 border-slate-200 dark:border-slate-800 hover:border-brand-400'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <FlagIcon region={rId} size="md" />
                          <span className="font-bold text-sm text-slate-900 dark:text-white">{r.name}</span>
                        </div>
                        <span className="text-xs font-mono font-bold text-brand-600 dark:text-brand-400">
                          {r.currencySymbol} ({r.currencyCode})
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
                        {rId === 'UK' && '0% Private seller fees & 12.8% business'}
                        {rId === 'US' && '13.6% general rate, $0.30/$0.40 order fee'}
                        {rId === 'CA' && '13.25% standard rate in Canadian CAD'}
                        {rId === 'AU' && '13.4% standard rate with AU$25k tiers'}
                        {rId === 'DE' && '0% Privatverkäufer & gewerbliche Tarife'}
                      </p>
                      <div className="mt-3 flex items-center gap-1 text-xs font-bold text-brand-600 dark:text-brand-400">
                        <span>Calculate {r.name} Fees</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Why FeeVibe Feature Strip */}
              <div className="mt-8 pt-6 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-900 dark:text-white block">Official 2026 Policies</strong>
                    <span>Verified against official eBay Seller Center rate cards and managed payment updates.</span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Zap className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-900 dark:text-white block">Real-Time Visuals</strong>
                    <span>Instant profit breakdown, interactive revenue donut charts, and break-even targets.</span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Globe2 className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-900 dark:text-white block">5 Major Markets</strong>
                    <span>Full coverage for US, UK, Canada, Australia, and Germany sellers.</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Dedicated Regional SEO Editorial Content Section */}
        <RegionalContentSection
          content={activeSeoContent}
          onNavigateRegion={navigateToRegion}
        />

        {/* Trust & Official Documentation Verified Section */}
        <TrustAndSourcesSection currentRegion={input.region} />
      </main>

      {/* Sticky Bottom Bar for Mobile Devices */}
      <StickyMobileBar
        result={result}
        input={input}
        onCalculate={handleManualCalculate}
        isCalculating={isCalculating}
        hasCalculated={hasCalculated}
      />

      {/* Modals & Drawers */}
      <CompareRegionsModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        baseInput={input}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        items={historyItems}
        onClearHistory={handleClearHistory}
        onDeleteItem={handleDeleteHistoryItem}
        onLoadItem={(item) => {
          setInput({ ...item.input });
          runCalculation(item.input);
          setIsHistoryOpen(false);
          scrollToCalculator();
        }}
      />

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default App;
