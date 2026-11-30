import { describe, expect, it } from 'vitest';
import { calculateEbayFees } from './calculator';
import type { CalculationInput } from '../types';

/** Default input mirrors the app's defaults in App.tsx. */
function baseInput(overrides: Partial<CalculationInput> = {}): CalculationInput {
  return {
    region: 'US',
    categoryId: 'most-categories',
    sellerType: 'standard',
    storeSubscription: 'none',
    sellerLevel: 'above_standard',
    soldPrice: 100,
    shippingCharged: 10,
    itemCost: 50,
    shippingCost: 10,
    adRatePercent: 0,
    otherCosts: 0,
    international: false,
    isBulk: false,
    includeSalesTax: false,
    salesTaxMethod: 'percent',
    salesTaxAmount: 0,
    ...overrides,
  };
}

describe('calculateEbayFees — worked example from docs/FEE_METHODOLOGY.md', () => {
  it('matches the documented US example exactly', () => {
    const r = calculateEbayFees(baseInput());
    expect(r.totalRevenue).toBeCloseTo(110, 2);
    expect(r.finalValueFee).toBeCloseTo(14.96, 2);
    expect(r.perOrderFee).toBeCloseTo(0.4, 2);
    expect(r.totalFees).toBeCloseTo(15.36, 2);
    expect(r.netProfit).toBeCloseTo(34.64, 2);
    expect(r.profitMargin).toBeCloseTo(31.5, 1);
    expect(r.roi).toBeCloseTo(57.7, 1);
    expect(r.breakEvenPrice).toBeCloseTo(59.91, 2);
  });
});

describe('tiered FVF rates', () => {
  it('charges the over-tier rate only above the $7,500 threshold (US most categories)', () => {
    const r = calculateEbayFees(baseInput({ soldPrice: 8000, shippingCharged: 0, itemCost: 0, shippingCost: 0 }));
    // $7,500 × 13.6% + $500 × 2.35% = $1,031.75 (old engine: $1,088.00)
    expect(r.finalValueFee).toBeCloseTo(1031.75, 2);
    expect(r.totalFees).toBeCloseTo(1032.15, 2);
    expect(r.finalValueFeeRateEffective).toBeCloseTo(12.9, 2);
  });

  it('charges the base rate on the whole amount exactly at the threshold', () => {
    const r = calculateEbayFees(baseInput({ soldPrice: 7500, shippingCharged: 0, itemCost: 0, shippingCost: 0 }));
    expect(r.finalValueFee).toBeCloseTo(1020, 2);
  });

  it('charges the over-tier rate on just $1 above the threshold', () => {
    const r = calculateEbayFees(baseInput({ soldPrice: 7501, shippingCharged: 0, itemCost: 0, shippingCost: 0 }));
    expect(r.finalValueFee).toBeCloseTo(1020.02, 2);
  });

  it('applies the per-category store rates to both tier rates', () => {
    const r = calculateEbayFees(
      baseInput({ soldPrice: 8000, shippingCharged: 0, itemCost: 0, shippingCost: 0, storeSubscription: 'basic' }),
    );
    // Store rates for most US categories are 12.7% / 2.35% (not the old
    // flat base − 0.9pp on both tiers): $7,500 × 12.7% + $500 × 2.35% = $964.25
    expect(r.finalValueFee).toBeCloseTo(964.25, 2);
    expect(r.totalFees).toBeCloseTo(964.65, 2);
    // Store saving vs the standard tiered FVF of $1,031.75
    expect(r.storeDiscount).toBeCloseTo(67.5, 2);
  });

  it('uses the $1,000 / 9% tier for US fine jewelry', () => {
    const r = calculateEbayFees(
      baseInput({ categoryId: 'fine-jewelry', soldPrice: 2000, shippingCharged: 0, itemCost: 0, shippingCost: 0 }),
    );
    // $1,000 × 15% + $1,000 × 9% = $240.00
    expect(r.finalValueFee).toBeCloseTo(240, 2);
    expect(r.totalFees).toBeCloseTo(240.4, 2);
  });

  it('uses the £5,000 / 3% tier for UK business sellers', () => {
    const r = calculateEbayFees(
      baseInput({
        region: 'UK',
        categoryId: 'most-categories-uk',
        sellerType: 'business',
        soldPrice: 6000,
        shippingCharged: 0,
        itemCost: 0,
        shippingCost: 0,
      }),
    );
    // FVF £5,000 × 12.8% + £1,000 × 3% = £670.00; regulatory 0.42% × £6,000 = £25.20
    expect(r.finalValueFee).toBeCloseTo(670, 2);
    expect(r.regulatoryFee).toBeCloseTo(25.2, 2);
    expect(r.totalFees).toBeCloseTo(695.6, 2);
  });
});

describe('seller-level adjustments', () => {
  it('applies the 6% Below Standard surcharge', () => {
    const r = calculateEbayFees(baseInput({ sellerLevel: 'below_standard' }));
    // 13.6% × 1.06 = 14.416% × $110 = $15.86; surcharge amount $0.90
    expect(r.finalValueFee).toBeCloseTo(15.86, 2);
    expect(r.totalFees).toBeCloseTo(16.26, 2);
    expect(r.sellerLevelAdjustment).toBeCloseTo(0.9, 2);
  });

  it('applies the 10% Top Rated discount', () => {
    const r = calculateEbayFees(baseInput({ sellerLevel: 'top_rated' }));
    // 13.6% × 0.90 = 12.24% × $110 = $13.46; discount amount −$1.50
    expect(r.finalValueFee).toBeCloseTo(13.46, 2);
    expect(r.totalFees).toBeCloseTo(13.86, 2);
    expect(r.sellerLevelAdjustment).toBeCloseTo(-1.5, 2);
  });

  it('applies the per-category store rate without a tier', () => {
    const r = calculateEbayFees(baseInput({ storeSubscription: 'basic' }));
    // Most US categories: store base 12.7% (13.6% − 0.9pp) × $110 = $13.97; store saving $0.99
    expect(r.finalValueFee).toBeCloseTo(13.97, 2);
    expect(r.totalFees).toBeCloseTo(14.37, 2);
    expect(r.storeDiscount).toBeCloseTo(0.99, 2);
  });
});

describe('per-category store rates', () => {
  it('uses the 9.35% store rate for computers, not 13.6% − 0.9pp', () => {
    const r = calculateEbayFees(
      baseInput({ categoryId: 'computers-tablets-networking', storeSubscription: 'basic' }),
    );
    // 9.35% × $110 = $10.29 (the flat 0.9pp discount would give $13.97)
    expect(r.finalValueFee).toBeCloseTo(10.29, 2);
    expect(r.totalFees).toBeCloseTo(10.69, 2);
    // Saving vs the standard 13.6% FVF of $14.96
    expect(r.storeDiscount).toBeCloseTo(4.68, 2);
  });

  it('uses the 13% / 7% store tier for US fine jewelry', () => {
    const r = calculateEbayFees(
      baseInput({ categoryId: 'fine-jewelry', soldPrice: 2000, shippingCharged: 0, itemCost: 0, shippingCost: 0, storeSubscription: 'basic' }),
    );
    // $1,000 × 13% + $1,000 × 7% = $200.00 (standard rates give $240.00)
    expect(r.finalValueFee).toBeCloseTo(200, 2);
    expect(r.totalFees).toBeCloseTo(200.4, 2);
    expect(r.storeDiscount).toBeCloseTo(40, 2);
  });

  it('uses the 9% / 3% store tier for bullion', () => {
    const r = calculateEbayFees(
      baseInput({ categoryId: 'bullion-coins', soldPrice: 2000, shippingCharged: 0, itemCost: 0, shippingCost: 0, storeSubscription: 'basic' }),
    );
    // $1,500 × 9% + $500 × 3% = $150.00 (standard rates give $233.75)
    expect(r.finalValueFee).toBeCloseTo(150, 2);
    expect(r.storeDiscount).toBeCloseTo(83.75, 2);
  });

  it('saves nothing where the store rate equals the standard rate (sneakers $150+)', () => {
    const r = calculateEbayFees(
      baseInput({ categoryId: 'athletic-shoes-over-150', soldPrice: 200, shippingCharged: 0, itemCost: 0, shippingCost: 0, storeSubscription: 'basic' }),
    );
    expect(r.finalValueFee).toBeCloseTo(16, 2);
    expect(r.storeDiscount).toBe(0);
    expect(r.breakdowns.some((b) => b.id === 'store-savings')).toBe(false);
  });

  it('uses the 11.9% / 2.5% store tier for UK business sellers', () => {
    const r = calculateEbayFees(
      baseInput({
        region: 'UK',
        categoryId: 'most-categories-uk',
        sellerType: 'business',
        soldPrice: 6000,
        shippingCharged: 0,
        itemCost: 0,
        shippingCost: 0,
        storeSubscription: 'basic',
      }),
    );
    // FVF £5,000 × 11.9% + £1,000 × 2.5% = £620.00 (standard rates give £670.00);
    // regulatory 0.42% × £6,000 = £25.20
    expect(r.finalValueFee).toBeCloseTo(620, 2);
    expect(r.storeDiscount).toBeCloseTo(50, 2);
    expect(r.regulatoryFee).toBeCloseTo(25.2, 2);
    expect(r.totalFees).toBeCloseTo(645.6, 2);
  });
});

describe('private sellers and extra fees', () => {
  it('charges a UK private seller 0% FVF and no per-order fee', () => {
    const r = calculateEbayFees(
      baseInput({ region: 'UK', categoryId: 'most-categories-uk', sellerType: 'private', soldPrice: 100, shippingCharged: 0 }),
    );
    expect(r.finalValueFee).toBe(0);
    expect(r.perOrderFee).toBe(0);
    expect(r.totalFees).toBe(0);
  });

  it('adds the 1.65% international fee', () => {
    const r = calculateEbayFees(baseInput({ soldPrice: 100, shippingCharged: 0, itemCost: 0, shippingCost: 0, international: true }));
    expect(r.internationalFee).toBeCloseTo(1.65, 2);
    expect(r.totalFees).toBeCloseTo(15.65, 2);
  });

  it('adds the Promoted Listings ad fee', () => {
    const r = calculateEbayFees(baseInput({ soldPrice: 100, shippingCharged: 0, itemCost: 0, shippingCost: 0, adRatePercent: 5 }));
    expect(r.adFee).toBeCloseTo(5, 2);
    expect(r.totalFees).toBeCloseTo(19, 2);
  });
});

describe('break-even price', () => {
  it('matches the documented worked example', () => {
    expect(calculateEbayFees(baseInput()).breakEvenPrice).toBeCloseTo(59.91, 2);
  });

  it('yields (approximately) zero profit when sold at the break-even price', () => {
    const first = calculateEbayFees(baseInput());
    const atBreakEven = calculateEbayFees(baseInput({ soldPrice: first.breakEvenPrice }));
    expect(atBreakEven.netProfit).toBeCloseTo(0, 2);
  });

  it('solves break-even above the tier threshold', () => {
    const r = calculateEbayFees(baseInput({ soldPrice: 0, shippingCharged: 0, itemCost: 7000, shippingCost: 0 }));
    // Below-threshold solve gives $8,102.31 > $7,500, so the tiered solve applies.
    expect(r.breakEvenPrice).toBeCloseTo(8032.92, 2);
    const atBreakEven = calculateEbayFees(
      baseInput({ soldPrice: r.breakEvenPrice, shippingCharged: 0, itemCost: 7000, shippingCost: 0 }),
    );
    expect(atBreakEven.netProfit).toBeCloseTo(0, 2);
  });
});
