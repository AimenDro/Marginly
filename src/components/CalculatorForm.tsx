import React, { useState } from 'react';
import { CalculationInput, StoreSubscription, SellerPerformanceLevel } from '../types';
import { REGIONS, CATEGORIES_BY_REGION, STORE_TIERS, SELLER_PERFORMANCE_LEVELS } from '../data/ebayRates';
import { CategorySearchSelect } from './CategorySearchSelect';
import { Tooltip } from './Tooltip';
import { FlagIcon } from './FlagIcon';
import {
  DollarSign,
  Package,
  Truck,
  Layers,
  Sparkles,
  RotateCcw,
  Store,
  Award,
  Flame,
  Globe,
  TrendingUp,
  AlertCircle,
  Loader2,
  Boxes,
  Receipt,
} from 'lucide-react';

interface CalculatorFormProps {
  input: CalculationInput;
  onChangeInput: (newInput: CalculationInput) => void;
  onCalculate: () => void;
  onReset: () => void;
  isCalculating: boolean;
  autoCalculate: boolean;
  onToggleAutoCalculate: (val: boolean) => void;
}

export const CalculatorForm: React.FC<CalculatorFormProps> = ({
  input,
  onChangeInput,
  onCalculate,
  onReset,
  isCalculating,
  autoCalculate,
  onToggleAutoCalculate,
}) => {
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});

  const region = REGIONS[input.region] || REGIONS.US;
  const categories = CATEGORIES_BY_REGION[input.region] || CATEGORIES_BY_REGION.US;
  const currencySymbol = region.currencySymbol;

  const handleFieldChange = (field: keyof CalculationInput, value: any) => {
    onChangeInput({
      ...input,
      [field]: value,
    });
  };

  const markTouched = (field: string) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
  };

  // Validation rules
  const errors: Record<string, string> = {};
  if (input.soldPrice < 0) errors.soldPrice = 'Price cannot be negative';
  if (input.shippingCharged < 0) errors.shippingCharged = 'Shipping charged cannot be negative';
  if (input.itemCost < 0) errors.itemCost = 'Item cost cannot be negative';
  if (input.shippingCost < 0) errors.shippingCost = 'Actual shipping cannot be negative';
  if (input.otherCosts < 0) errors.otherCosts = 'Other costs cannot be negative';
  if (input.adRatePercent < 0 || input.adRatePercent > 100) errors.adRatePercent = 'Ad rate must be between 0% and 100%';
  if (input.isBulk && (input.bulkQuantity ?? 1) < 1) errors.bulkQuantity = 'Must be at least 1 order';

  const isUKOrDE = input.region === 'UK' || input.region === 'DE';

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none space-y-6">
      {/* Header & Auto-Calculate Switch */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>Listing Details & Costs</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono font-semibold flex items-center gap-1.5 border border-slate-200 dark:border-slate-700">
              <FlagIcon region={input.region} size="sm" />
              <span>{region.currencyCode}</span>
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Enter your product pricing to compute exact eBay fees
          </p>
        </div>

        {/* Auto calculate toggle */}
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300 hidden sm:inline">
            Auto-calc
          </span>
          <div className="relative">
            <input
              type="checkbox"
              checked={autoCalculate}
              onChange={(e) => onToggleAutoCalculate(e.target.checked)}
              className="sr-only"
            />
            <div
              className={`w-9 h-5 rounded-full transition-colors ${
                autoCalculate ? 'bg-brand-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform transform mt-0.5 ml-0.5 ${
                  autoCalculate ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </div>
          </div>
        </label>
      </div>

      {/* Seller Type Segmented Pill Control */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-brand-500" />
            <span>Seller Account Type</span>
          </span>
          <Tooltip content="Select whether you sell as a private individual or a registered business/store subscriber." />
        </label>

        <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-750 gap-1">
          {region.supportedSellerTypes.map((st) => {
            const isSelected = input.sellerType === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => handleFieldChange('sellerType', st.id)}
                className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-150 flex flex-col items-center justify-center text-center ${
                  isSelected
                    ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-sm border border-slate-200/80 dark:border-slate-700'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <span>{st.label}</span>
              </button>
            );
          })}
        </div>

        {isUKOrDE && input.sellerType === 'private' && (
          <div className="mt-2.5 px-3 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-[11px] text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              <strong>0% Commission active!</strong> Private sellers in {region.name} sell without standard Final Value Fees.
            </span>
          </div>
        )}
      </div>

      {/* Store Subscription Level & Seller Performance Level Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Store Subscription Level */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-brand-500" />
              <span>Store Subscription</span>
            </span>
            <Tooltip content="Basic, Premium, Anchor & Enterprise Stores get the category's lower per-category store rate (e.g. 13.6% → 9.35% for computers). Starter Store & No Store pay standard rates." />
          </label>
          <select
            value={input.storeSubscription || 'none'}
            onChange={(e) => handleFieldChange('storeSubscription', e.target.value as StoreSubscription)}
            className="w-full px-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 hover:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-colors cursor-pointer"
          >
            {STORE_TIERS.map((tier) => (
              <option key={tier.id} value={tier.id}>
                {tier.label}
              </option>
            ))}
          </select>
        </div>

        {/* Seller Performance Level */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-amber-500" />
              <span>Seller Performance Level</span>
            </span>
            <Tooltip content="10% Top Rated discount applies to the Final Value Fee percentage portion for sellers based in the selling region. Below Standard sellers pay a penalty surcharge (6%)." />
          </label>
          <select
            value={input.sellerLevel || 'above_standard'}
            onChange={(e) => handleFieldChange('sellerLevel', e.target.value as SellerPerformanceLevel)}
            className="w-full px-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 hover:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-colors cursor-pointer"
          >
            {SELLER_PERFORMANCE_LEVELS.map((level) => (
              <option key={level.id} value={level.id}>
                {level.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category Combobox */}
      <CategorySearchSelect
        categories={categories}
        selectedCategoryId={input.categoryId}
        onSelectCategory={(id) => handleFieldChange('categoryId', id)}
        currencySymbol={currencySymbol}
      />

      {/* Pricing & Cost Inputs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        {/* Sold Price */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-brand-500" />
              <span>Item Sold Price</span>
            </span>
            <Tooltip content="The final sale or Buy It Now price of the item paid by the buyer." />
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-mono font-bold text-slate-400 pointer-events-none">
              {currencySymbol}
            </span>
            <input
              type="number"
              min="0"
              step="any"
              value={input.soldPrice || ''}
              onChange={(e) => handleFieldChange('soldPrice', parseFloat(e.target.value) || 0)}
              onBlur={() => markTouched('soldPrice')}
              placeholder="0.00"
              className={`w-full pl-8 pr-3.5 py-2.5 bg-white dark:bg-slate-900 border rounded-xl text-sm font-mono font-semibold text-slate-900 dark:text-slate-100 focus:outline-none transition-colors ${
                errors.soldPrice && touchedFields.soldPrice
                  ? 'border-rose-500 focus:ring-2 focus:ring-rose-500/20 bg-rose-50/20'
                  : 'border-slate-300 dark:border-slate-700 hover:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
              }`}
            />
          </div>
          {errors.soldPrice && touchedFields.soldPrice && (
            <p className="mt-1 text-[11px] text-rose-500 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> {errors.soldPrice}
            </p>
          )}
        </div>

        {/* Shipping Charged to Buyer */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-brand-500" />
              <span>Shipping Charged to Buyer</span>
            </span>
            <Tooltip content="Postage amount charged to the buyer (eBay Final Value Fees are assessed on Item Price + Shipping Charged). Enter 0.00 if offering Free Shipping." />
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-mono font-bold text-slate-400 pointer-events-none">
              {currencySymbol}
            </span>
            <input
              type="number"
              min="0"
              step="any"
              value={input.shippingCharged || ''}
              onChange={(e) => handleFieldChange('shippingCharged', parseFloat(e.target.value) || 0)}
              onBlur={() => markTouched('shippingCharged')}
              placeholder="0.00"
              className={`w-full pl-8 pr-3.5 py-2.5 bg-white dark:bg-slate-900 border rounded-xl text-sm font-mono font-semibold text-slate-900 dark:text-slate-100 focus:outline-none transition-colors ${
                errors.shippingCharged && touchedFields.shippingCharged
                  ? 'border-rose-500 focus:ring-2 focus:ring-rose-500/20 bg-rose-50/20'
                  : 'border-slate-300 dark:border-slate-700 hover:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
              }`}
            />
          </div>
          {errors.shippingCharged && touchedFields.shippingCharged && (
            <p className="mt-1 text-[11px] text-rose-500 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> {errors.shippingCharged}
            </p>
          )}
        </div>

        {/* Item Cost */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-brand-500" />
              <span>Item Acquisition Cost</span>
            </span>
            <Tooltip content="What you paid to purchase, manufacture, or source the item." />
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-mono font-bold text-slate-400 pointer-events-none">
              {currencySymbol}
            </span>
            <input
              type="number"
              min="0"
              step="any"
              value={input.itemCost || ''}
              onChange={(e) => handleFieldChange('itemCost', parseFloat(e.target.value) || 0)}
              onBlur={() => markTouched('itemCost')}
              placeholder="0.00"
              className={`w-full pl-8 pr-3.5 py-2.5 bg-white dark:bg-slate-900 border rounded-xl text-sm font-mono font-semibold text-slate-900 dark:text-slate-100 focus:outline-none transition-colors ${
                errors.itemCost && touchedFields.itemCost
                  ? 'border-rose-500 focus:ring-2 focus:ring-rose-500/20 bg-rose-50/20'
                  : 'border-slate-300 dark:border-slate-700 hover:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
              }`}
            />
          </div>
          {errors.itemCost && touchedFields.itemCost && (
            <p className="mt-1 text-[11px] text-rose-500 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> {errors.itemCost}
            </p>
          )}
        </div>

        {/* Actual Shipping Cost */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-brand-500" />
              <span>Actual Shipping Cost Paid</span>
            </span>
            <Tooltip content="Your true out-of-pocket cost for postage and shipping labels." />
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-mono font-bold text-slate-400 pointer-events-none">
              {currencySymbol}
            </span>
            <input
              type="number"
              min="0"
              step="any"
              value={input.shippingCost || ''}
              onChange={(e) => handleFieldChange('shippingCost', parseFloat(e.target.value) || 0)}
              onBlur={() => markTouched('shippingCost')}
              placeholder="0.00"
              className={`w-full pl-8 pr-3.5 py-2.5 bg-white dark:bg-slate-900 border rounded-xl text-sm font-mono font-semibold text-slate-900 dark:text-slate-100 focus:outline-none transition-colors ${
                errors.shippingCost && touchedFields.shippingCost
                  ? 'border-rose-500 focus:ring-2 focus:ring-rose-500/20 bg-rose-50/20'
                  : 'border-slate-300 dark:border-slate-700 hover:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
              }`}
            />
          </div>
          {errors.shippingCost && touchedFields.shippingCost && (
            <p className="mt-1 text-[11px] text-rose-500 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> {errors.shippingCost}
            </p>
          )}
        </div>
      </div>

      {/* Advanced / Optional Fields Collapsible Bar */}
      <div className="p-4 bg-slate-50 dark:bg-slate-850/60 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-4">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-brand-500" />
          <span>Optional Listing Add-Ons & Advanced Tools</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Promoted Listings Ad Rate */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              <span>Promoted Ad Rate %</span>
            </span>
            <Tooltip content="Promoted Listings Standard fee: (Sold Price + Shipping Charged) × (Ad Rate % / 100). Assumes the sale was attributed to the promoted listing." />
          </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={input.adRatePercent || ''}
                onChange={(e) => handleFieldChange('adRatePercent', parseFloat(e.target.value) || 0)}
                placeholder="0.0"
                className="w-full pl-3 pr-8 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs sm:text-sm font-mono font-semibold text-slate-900 dark:text-slate-100 hover:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
              <span className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs font-bold text-slate-400 pointer-events-none">
                %
              </span>
            </div>
          </div>

          {/* Other Costs (Packaging/boxes) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-indigo-500" />
                <span>Packaging & Other Costs</span>
              </span>
              <Tooltip content="Packaging supplies, bubble wrap, poly mailers, labels, or miscellaneous prep costs." />
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-mono font-bold text-slate-400 pointer-events-none">
                {currencySymbol}
              </span>
              <input
                type="number"
                min="0"
                step="any"
                value={input.otherCosts || ''}
                onChange={(e) => handleFieldChange('otherCosts', parseFloat(e.target.value) || 0)}
                placeholder="0.00"
                className="w-full pl-8 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs sm:text-sm font-mono font-semibold text-slate-900 dark:text-slate-100 hover:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          </div>
        </div>

        {/* Bulk Calculator Section */}
        <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60 space-y-2">
          <label className="flex items-center justify-between cursor-pointer select-none">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Boxes className="w-3.5 h-3.5 text-brand-500" />
              <span>Calculate for Multiple Orders / Volume Estimate?</span>
            </span>
            <input
              type="checkbox"
              checked={input.isBulk || false}
              onChange={(e) => handleFieldChange('isBulk', e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-700 text-brand-600 focus:ring-brand-500 cursor-pointer"
            />
          </label>

          {input.isBulk && (
            <div className="pl-5 pt-1.5 flex items-center gap-3 animate-fade-in">
              <label className="text-xs text-slate-600 dark:text-slate-400 shrink-0">
                Number of Orders:
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={input.bulkQuantity || 10}
                onChange={(e) => handleFieldChange('bulkQuantity', Math.max(1, parseInt(e.target.value) || 1))}
                className="w-28 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-mono font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
              <span className="text-[11px] text-slate-400">
                (Generates monthly/batch volume card)
              </span>
            </div>
          )}
        </div>

        {/* Sales Tax Transparency Section */}
        <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60 space-y-2">
          <label className="flex items-center justify-between cursor-pointer select-none">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Receipt className="w-3.5 h-3.5 text-sky-500" />
              <span>Include Estimated Buyer Sales Tax / VAT (Transparency)?</span>
            </span>
            <input
              type="checkbox"
              checked={input.includeSalesTax || false}
              onChange={(e) => handleFieldChange('includeSalesTax', e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-700 text-brand-600 focus:ring-brand-500 cursor-pointer"
            />
          </label>

          {input.includeSalesTax && (
            <div className="pl-5 pt-1.5 space-y-2 animate-fade-in">
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={input.salesTaxMethod || 'percent'}
                  onChange={(e) => handleFieldChange('salesTaxMethod', e.target.value as 'percent' | 'fixed')}
                  className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-800 dark:text-slate-200"
                >
                  <option value="percent">Percentage (%)</option>
                  <option value="fixed">Fixed Amount ({currencySymbol})</option>
                </select>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={input.salesTaxAmount || ''}
                  onChange={(e) => handleFieldChange('salesTaxAmount', parseFloat(e.target.value) || 0)}
                  placeholder={input.salesTaxMethod === 'fixed' ? '0.00' : 'e.g. 8.25%'}
                  className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                Sales tax is collected from the buyer and remitted directly by eBay — does not affect your net profit.
              </p>
            </div>
          )}
        </div>

        {/* International checkbox */}
        <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60">
          <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600 dark:text-slate-300 select-none">
            <input
              type="checkbox"
              checked={input.international || false}
              onChange={(e) => handleFieldChange('international', e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-700 text-brand-600 focus:ring-brand-500 cursor-pointer"
            />
            <span className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-slate-400" />
              <span>International Buyer Transaction (+1.65% cross-border fee)</span>
            </span>
          </label>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 pt-2">
        <button
          type="button"
          onClick={onCalculate}
          disabled={isCalculating}
          className="flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-brand-600 via-brand-500 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 shadow-lg shadow-brand-500/25 active:scale-[0.98] transition-all duration-150 disabled:opacity-75 cursor-pointer"
        >
          {isCalculating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-white" />
              <span>Calculating Real Profit...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-brand-200" />
              <span>Calculate Profit & Fees</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onReset}
          className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors cursor-pointer"
          title="Reset all fields"
          aria-label="Reset form"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
