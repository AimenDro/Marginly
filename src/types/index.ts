export type RegionId = 'US' | 'UK' | 'DE' | 'AU' | 'CA';

export type SellerType = 'standard' | 'private' | 'business' | 'store';

export type StoreSubscription = 'none' | 'starter' | 'basic' | 'premium' | 'anchor' | 'enterprise';

export type SellerPerformanceLevel = 'top_rated' | 'above_standard' | 'below_standard';

export interface RegionInfo {
  id: RegionId;
  name: string;
  country: string;
  flag: string;
  currencySymbol: string;
  currencyCode: string;
  locale: string;
  supportedSellerTypes: {
    id: SellerType;
    label: string;
    description: string;
  }[];
  regulatoryFeeRate?: number; // e.g. UK 0.42%
  fixedOrderFee: number; // e.g. $0.30 or £0.30
  sourceName: string;
  sourceUrl: string;
  lastVerified: string;
}

export interface CategoryRate {
  id: string;
  name: string;
  group: string;
  basePercent: number; // Standard FVF %
  tierThreshold?: number; // e.g. first $7,500
  overTierPercent?: number; // e.g. 2.35% for amount over threshold
  storeBasePercent?: number; // If store subscription applied
  storeOverTierPercent?: number;
  perOrderFeeOverride?: number;
  notes?: string;
}

export interface CalculationInput {
  region: RegionId;
  categoryId: string;
  sellerType: SellerType;
  storeSubscription: StoreSubscription;
  sellerLevel: SellerPerformanceLevel;
  soldPrice: number;
  shippingCharged: number;
  itemCost: number;
  shippingCost: number;
  adRatePercent: number;
  otherCosts: number;
  international: boolean;
  isBulk?: boolean;
  bulkQuantity?: number;
  includeSalesTax?: boolean;
  salesTaxMethod?: 'percent' | 'fixed';
  salesTaxAmount?: number;
}

export interface CalculationBreakdownItem {
  id: string;
  label: string;
  amount: number;
  rateStr?: string;
  info?: string;
  isDiscount?: boolean;
}

export interface BulkSummary {
  quantity: number;
  totalRevenue: number;
  totalFees: number;
  totalNetProfit: number;
  totalItemCosts: number;
}

export interface CalculationResult {
  totalRevenue: number;
  finalValueFee: number;
  finalValueFeeRateEffective: number;
  sellerLevelAdjustment: number;
  perOrderFee: number;
  adFee: number;
  regulatoryFee: number;
  internationalFee: number;
  storeDiscount: number;
  buyerSalesTax: number;
  totalChargedToBuyer: number;
  totalFees: number;
  itemCost: number;
  shippingCost: number;
  otherCosts: number;
  totalExpenses: number;
  netProfit: number;
  profitMargin: number;
  roi: number;
  breakEvenPrice: number;
  bulkSummary?: BulkSummary;
  breakdowns: CalculationBreakdownItem[];
  currencySymbol: string;
  currencyCode: string;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  title: string;
  input: CalculationInput;
  result: CalculationResult;
}
