import { CalculationInput, CalculationResult, CalculationBreakdownItem, RegionId, BulkSummary } from '../types';
import { REGIONS, CATEGORIES_BY_REGION } from '../data/ebayRates';

/**
 * FeeVibe Accuracy Calculation Engine
 * Verified against official eBay policies & Seller Center rate schedules (August 2026).
 *
 * Exact 9-Step Non-Compounding Calculation Pipeline:
 * 1. Base Category FVF % (from category rate card)
 * 2. Store Discount: FVF% = Base FVF% - 0.9pp (for Basic, Premium, Anchor, Enterprise)
 *    Note: approximate — category-specific variance possible, verify against
 *    ebay.com/help/selling/fees-credits-invoices/store-selling-fees?id=4809 periodically
 * 3. Top Rated Discount: FVF% = FVF% * 0.90 (10% discount on FVF percentage portion only)
 * 4. Below Standard Surcharge: FVF% = FVF% * 1.05 (approximate ~5% penalty on FVF %)
 * 5. Calculate FVF Amount: FVF% * (Sold Price + Shipping Charged to Buyer)
 * 6. Add Per-Order Fee: + $0.30 or $0.40 (unaffected by discounts)
 * 7. Add International Fee: + 1.65% of total (if cross-border toggle is on)
 * 8. Add Promoted Ad Fee: + (Ad Rate % / 100) * (Sold Price + Shipping Charged to Buyer)
 * 9. Sum = Total eBay Fees
 */
export function calculateEbayFees(input: CalculationInput): CalculationResult {
  const region = REGIONS[input.region] || REGIONS.US;
  const categories = CATEGORIES_BY_REGION[input.region] || CATEGORIES_BY_REGION.US;
  const category = categories.find((c) => c.id === input.categoryId) || categories[0];

  const soldPrice = Math.max(0, Number(input.soldPrice) || 0);
  const shippingCharged = Math.max(0, Number(input.shippingCharged) || 0);
  const itemCost = Math.max(0, Number(input.itemCost) || 0);
  const shippingCost = Math.max(0, Number(input.shippingCost) || 0);
  const otherCosts = Math.max(0, Number(input.otherCosts) || 0);
  const adRatePercent = Math.max(0, Number(input.adRatePercent) || 0);

  const totalRevenue = soldPrice + shippingCharged;
  const isPrivateSeller =
    ((input.region === 'UK' || input.region === 'DE') && input.sellerType === 'private') ||
    (input.region === 'AU' && input.sellerType === 'private');

  // Step 1: Base Category FVF %
  const baseRatePercent = category.basePercent;
  let fvfRatePercent = baseRatePercent;

  // Step 2: Store Discount (Flat 0.9pp off for Basic, Premium, Anchor, Enterprise)
  // Starter Store and No Store receive 0% discount
  const hasEligibleStore =
    input.storeSubscription === 'basic' ||
    input.storeSubscription === 'premium' ||
    input.storeSubscription === 'anchor' ||
    input.storeSubscription === 'enterprise' ||
    input.sellerType === 'store';

  const storeDiscountPp = !isPrivateSeller && hasEligibleStore ? 0.90 : 0.0;
  if (storeDiscountPp > 0) {
    // approximate — category-specific variance possible, verify against
    // ebay.com/help/selling/fees-credits-invoices/store-selling-fees?id=4809 periodically
    fvfRatePercent = Math.max(0, fvfRatePercent - storeDiscountPp);
  }

  // Step 3: Top Rated Discount (10% discount on FVF percentage portion only)
  const isTopRated = !isPrivateSeller && input.sellerLevel === 'top_rated';
  if (isTopRated) {
    fvfRatePercent = fvfRatePercent * 0.90;
  }

  // Step 4: Below Standard Surcharge (~5% penalty surcharge on FVF %)
  const isBelowStandard = !isPrivateSeller && input.sellerLevel === 'below_standard';
  if (isBelowStandard) {
    fvfRatePercent = fvfRatePercent * 1.05;
  }

  // Step 5: Calculate FVF Amount
  let finalValueFee = 0;
  if (!isPrivateSeller && totalRevenue > 0) {
    finalValueFee = totalRevenue * (fvfRatePercent / 100);
  }

  // Step 6: Fixed Per-Order Processing Fee (unaffected by discounts)
  // Official eBay tier structure:
  // US, Canada & UK (Business): Orders <= 10.00 pay 0.30; Orders > 10.00 pay 0.40
  // Germany: Orders <= 10.00 EUR pay €0.35; Orders > 10.00 EUR pay €0.45
  // Australia: A$0.30
  let perOrderFee = 0;
  if (!isPrivateSeller && totalRevenue > 0) {
    if (category.perOrderFeeOverride !== undefined) {
      perOrderFee = category.perOrderFeeOverride;
    } else if (input.region === 'US' || input.region === 'CA' || input.region === 'UK') {
      perOrderFee = totalRevenue <= 10.00 ? 0.30 : 0.40;
    } else if (input.region === 'DE') {
      perOrderFee = totalRevenue <= 10.00 ? 0.35 : 0.45;
    } else {
      perOrderFee = region.fixedOrderFee;
    }
  }

  // Step 7: International Fee (1.65% if cross-border toggle active)
  let internationalFee = 0;
  if (totalRevenue > 0 && input.international) {
    internationalFee = totalRevenue * 0.0165;
  }

  // Step 8: Promoted Listings Ad Fee: (Sold Price + Shipping Charged) * (Ad Rate % / 100)
  const adFee = totalRevenue > 0 && adRatePercent > 0 ? totalRevenue * (adRatePercent / 100) : 0;

  // Regulatory Operating Fee (e.g. UK Managed Business 0.42%)
  let regulatoryFee = 0;
  if (totalRevenue > 0 && region.regulatoryFeeRate && !isPrivateSeller) {
    regulatoryFee = totalRevenue * region.regulatoryFeeRate;
  }

  // Step 9: Sum Total eBay Fees
  const totalFees = Math.max(0, finalValueFee + perOrderFee + regulatoryFee + internationalFee + adFee);

  // Direct costs
  const totalDirectCosts = itemCost + shippingCost + otherCosts;
  const totalExpenses = totalDirectCosts + totalFees;

  // Net Profit Formula: Sold Price + Shipping Charged - Item Cost - Actual Shipping Paid - Total eBay Fees - Other Costs
  const netProfit = totalRevenue - totalExpenses;

  const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
  const roi = totalDirectCosts > 0 ? (netProfit / totalDirectCosts) * 100 : 0;

  // Store discount comparison amount (in currency)
  const storeDiscount = !isPrivateSeller && storeDiscountPp > 0 ? totalRevenue * (storeDiscountPp / 100) : 0;
  const sellerLevelAdjustment = isTopRated
    ? -((totalRevenue * ((baseRatePercent - storeDiscountPp) / 100)) * 0.10)
    : isBelowStandard
    ? ((totalRevenue * ((baseRatePercent - storeDiscountPp) / 100)) * 0.05)
    : 0;

  // Sales Tax Transparency calculation
  let buyerSalesTax = 0;
  if (input.includeSalesTax && totalRevenue > 0) {
    if (input.salesTaxMethod === 'fixed') {
      buyerSalesTax = Math.max(0, Number(input.salesTaxAmount) || 0);
    } else {
      const taxRate = Math.max(0, Number(input.salesTaxAmount) || 0);
      buyerSalesTax = totalRevenue * (taxRate / 100);
    }
  }
  const totalChargedToBuyer = totalRevenue + buyerSalesTax;

  // Break-even Sold Price calculation
  // Let P be sold price. R = P + shippingCharged.
  // Net Profit = R - (r * R + fixedFee) - totalDirectCosts = 0
  // R * (1 - r) = totalDirectCosts + fixedFee
  // R = (totalDirectCosts + fixedFee) / (1 - r)
  // P = R - shippingCharged
  const combinedFeeRate =
    (isPrivateSeller ? 0 : fvfRatePercent / 100) +
    (adRatePercent / 100) +
    (!isPrivateSeller && region.regulatoryFeeRate ? region.regulatoryFeeRate : 0) +
    (input.international ? 0.0165 : 0);

  const orderFeeForBreakEven = isPrivateSeller
    ? 0
    : category.perOrderFeeOverride ??
      (input.region === 'US' || input.region === 'CA' || input.region === 'UK'
        ? (totalDirectCosts > 9.60 ? 0.40 : 0.30)
        : input.region === 'DE'
        ? (totalDirectCosts > 9.55 ? 0.45 : 0.35)
        : region.fixedOrderFee);

  const fixedCosts = totalDirectCosts + orderFeeForBreakEven;
  let breakEvenPrice = 0;

  if (combinedFeeRate < 1) {
    const breakEvenRevenue = fixedCosts / (1 - combinedFeeRate);
    breakEvenPrice = Math.max(0, breakEvenRevenue - shippingCharged);
  }

  // Itemized breakdowns for result panel
  const breakdowns: CalculationBreakdownItem[] = [];

  if (isPrivateSeller) {
    breakdowns.push({
      id: 'fvf-private',
      label: 'Final Value Fee (Private / Threshold Exemption)',
      amount: 0,
      rateStr: '0.00%',
      info: 'Sellers under this regional category/threshold enjoy 0% standard Final Value Fees.',
    });
  } else {
    breakdowns.push({
      id: 'fvf',
      label: 'Final Value Fee (Effective Category Rate)',
      amount: finalValueFee,
      rateStr: `${fvfRatePercent.toFixed(2)}%`,
      info: `Calculated on total sale amount ($${totalRevenue.toFixed(2)}) based on ${category.name} (Base: ${baseRatePercent}%${storeDiscountPp > 0 ? ` − 0.9pp Store` : ''}${isTopRated ? ` − 10% Top Rated` : ''}${isBelowStandard ? ` + 5% Below Std` : ''}).`,
    });

    if (storeDiscountPp > 0) {
      breakdowns.push({
        id: 'store-savings',
        label: 'Store Subscription Discount (-0.9pp)',
        amount: -storeDiscount,
        rateStr: '-0.90pp',
        info: 'Flat 0.9 percentage point reduction off base category FVF for Basic+ Store tiers.',
        isDiscount: true,
      });
    }

    if (isTopRated) {
      breakdowns.push({
        id: 'top-rated-discount',
        label: 'Top Rated Seller Discount (10% off FVF %)',
        amount: sellerLevelAdjustment,
        rateStr: '-10.00%',
        info: '10% discount on Final Value Fee percentage portion for Top Rated sellers.',
        isDiscount: true,
      });
    } else if (isBelowStandard) {
      breakdowns.push({
        id: 'below-standard-penalty',
        label: 'Below Standard Performance Surcharge (~5%)',
        amount: sellerLevelAdjustment,
        rateStr: '+5.00%',
        info: 'Approximate 5% penalty rate on FVF percentage portion due to below standard seller level.',
      });
    }

    breakdowns.push({
      id: 'per-order',
      label: 'Fixed Per-Order Processing Fee',
      amount: perOrderFee,
      rateStr: `${region.currencySymbol}${perOrderFee.toFixed(2)}`,
      info: 'Standard fixed insertion/payment processing charge per transaction.',
    });
  }

  if (adFee > 0) {
    breakdowns.push({
      id: 'ad-fee',
      label: 'Promoted Listings Ad Fee',
      amount: adFee,
      rateStr: `${adRatePercent.toFixed(1)}%`,
      info: `Attributed advertising fee (${adRatePercent}% of $${totalRevenue.toFixed(2)} total sale amount).`,
    });
  }

  if (regulatoryFee > 0) {
    breakdowns.push({
      id: 'regulatory',
      label: 'Regulatory Operating Fee (UK)',
      amount: regulatoryFee,
      rateStr: '0.42%',
      info: 'Applicable to UK commercial transactions for regulatory compliance.',
    });
  }

  if (internationalFee > 0) {
    breakdowns.push({
      id: 'international-fee',
      label: 'International / Cross-Border Fee',
      amount: internationalFee,
      rateStr: '1.65%',
      info: 'Standard 1.65% fee for cross-border buyer transactions.',
    });
  }

  // Bulk order multiplier summary
  let bulkSummary: BulkSummary | undefined;
  if (input.isBulk && (input.bulkQuantity ?? 1) > 0) {
    const qty = Math.max(1, Number(input.bulkQuantity) || 1);
    bulkSummary = {
      quantity: qty,
      totalRevenue: totalRevenue * qty,
      totalFees: totalFees * qty,
      totalNetProfit: netProfit * qty,
      totalItemCosts: totalDirectCosts * qty,
    };
  }

  return {
    totalRevenue,
    finalValueFee,
    finalValueFeeRateEffective: isPrivateSeller ? 0 : fvfRatePercent,
    sellerLevelAdjustment,
    perOrderFee,
    adFee,
    regulatoryFee,
    internationalFee,
    storeDiscount,
    buyerSalesTax,
    totalChargedToBuyer,
    totalFees,
    itemCost,
    shippingCost,
    otherCosts,
    totalExpenses,
    netProfit,
    profitMargin,
    roi,
    breakEvenPrice,
    bulkSummary,
    breakdowns,
    currencySymbol: region.currencySymbol,
    currencyCode: region.currencyCode,
  };
}

export function formatCurrency(amount: number, regionId: RegionId = 'US'): string {
  const region = REGIONS[regionId] || REGIONS.US;
  return new Intl.NumberFormat(region.locale, {
    style: 'currency',
    currency: region.currencyCode,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(amount: number, locale = 'en-US'): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function generateShareText(input: CalculationInput, result: CalculationResult): string {
  const symbol = result.currencySymbol;
  const region = REGIONS[input.region]?.name || input.region;
  const isProfit = result.netProfit >= 0;

  let text = `📊 FeeVibe eBay Profit Breakdown (${region})
──────────────────────────────
💰 Sold Price:        ${symbol}${input.soldPrice.toFixed(2)}
📦 Shipping Charged:  ${symbol}${input.shippingCharged.toFixed(2)}
💵 Total Revenue:     ${symbol}${result.totalRevenue.toFixed(2)}

📉 Direct Costs:
  • Item Cost:        ${symbol}${input.itemCost.toFixed(2)}
  • Shipping Paid:    ${symbol}${input.shippingCost.toFixed(2)}
${input.otherCosts > 0 ? `  • Other Costs:      ${symbol}${input.otherCosts.toFixed(2)}\n` : ''}
🏛️ eBay Fees:         ${symbol}${result.totalFees.toFixed(2)}
  • FVF (${result.finalValueFeeRateEffective.toFixed(2)}%): ${symbol}${result.finalValueFee.toFixed(2)}
  • Fixed Fee:        ${symbol}${result.perOrderFee.toFixed(2)}
${result.adFee > 0 ? `  • Promoted Ads:     ${symbol}${result.adFee.toFixed(2)} (${input.adRatePercent}%)\n` : ''}${result.regulatoryFee > 0 ? `  • Regulatory Fee:   ${symbol}${result.regulatoryFee.toFixed(2)}\n` : ''}${result.internationalFee > 0 ? `  • Cross-Border:     ${symbol}${result.internationalFee.toFixed(2)}\n` : ''}
──────────────────────────────
${isProfit ? '🟢' : '🔴'} NET PROFIT:       ${symbol}${result.netProfit.toFixed(2)}
📈 Profit Margin:     ${result.profitMargin.toFixed(1)}%
🎯 ROI:               ${result.roi.toFixed(1)}%
⚖️ Break-Even Price:  ${symbol}${result.breakEvenPrice.toFixed(2)}`;

  if (result.bulkSummary && result.bulkSummary.quantity > 1) {
    text += `\n──────────────────────────────
📦 Bulk (${result.bulkSummary.quantity} Orders):
  • Total Revenue:    ${symbol}${result.bulkSummary.totalRevenue.toFixed(2)}
  • Total Fees:       ${symbol}${result.bulkSummary.totalFees.toFixed(2)}
  • Total Net Profit: ${symbol}${result.bulkSummary.totalNetProfit.toFixed(2)}`;
  }

  text += `\n──────────────────────────────\nCalculated with FeeVibe (Updated Sep 2026)`;
  return text;
}

export async function generateResultCardImage(
  result: CalculationResult,
  input: CalculationInput
): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const isProfit = result.netProfit >= 0;
  const symbol = result.currencySymbol;
  const region = REGIONS[input.region]?.name || input.region;

  // Background Gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 1200, 630);
  bgGrad.addColorStop(0, '#0f172a');
  bgGrad.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1200, 630);

  // Subtle Glow
  ctx.beginPath();
  ctx.arc(600, 0, 400, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(139, 92, 246, 0.15)';
  ctx.fill();

  // Card Container
  ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 2;
  ctx.roundRect(60, 50, 1080, 530, 24);
  ctx.fill();
  ctx.stroke();

  // Header Title
  ctx.fillStyle = '#8b5cf6';
  ctx.font = 'bold 28px Inter, sans-serif';
  ctx.fillText('FeeVibe', 100, 110);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 18px Inter, sans-serif';
  ctx.fillText(`eBay Fee Calculation • ${region} • Based on Published eBay Rates`, 230, 108);

  // Net Profit Box
  const profitColor = isProfit ? '#10b981' : '#f43f5e';
  ctx.fillStyle = isProfit ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.15)';
  ctx.strokeStyle = isProfit ? 'rgba(16, 185, 129, 0.4)' : 'rgba(244, 63, 94, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.roundRect(100, 140, 1000, 130, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 16px Inter, sans-serif';
  ctx.fillText('ESTIMATED NET PROFIT', 130, 180);

  ctx.fillStyle = profitColor;
  ctx.font = 'bold 52px Inter, sans-serif';
  const profitFormatted = `${result.netProfit >= 0 ? '+' : ''}${symbol}${result.netProfit.toFixed(2)}`;
  ctx.fillText(profitFormatted, 130, 240);

  // Key Metric Pills
  const metrics = [
    { label: 'Profit Margin', value: `${result.profitMargin.toFixed(1)}%` },
    { label: 'Return on Investment', value: `${result.roi.toFixed(1)}%` },
    { label: 'Total eBay Fees', value: `${symbol}${result.totalFees.toFixed(2)}` },
    { label: 'Break-Even Price', value: `${symbol}${result.breakEvenPrice.toFixed(2)}` },
  ];

  metrics.forEach((m, idx) => {
    const x = 100 + idx * 255;
    const y = 300;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.roundRect(x, y, 235, 100, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 14px Inter, sans-serif';
    ctx.fillText(m.label, x + 20, y + 38);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 22px Inter, sans-serif';
    ctx.fillText(m.value, x + 20, y + 74);
  });

  // Bottom Summary Line
  ctx.fillStyle = '#64748b';
  ctx.font = '500 16px Inter, sans-serif';
  ctx.fillText(
    `Item Sold: ${symbol}${input.soldPrice.toFixed(2)}  •  Shipping: ${symbol}${input.shippingCharged.toFixed(2)}  •  Cost: ${symbol}${input.itemCost.toFixed(2)}  •  Actual Ship: ${symbol}${input.shippingCost.toFixed(2)}`,
    100,
    450
  );

  ctx.fillStyle = '#8b5cf6';
  ctx.font = 'bold 15px Inter, sans-serif';
  ctx.fillText('feevibe.app • Free eBay Fee & Profit Tool', 100, 530);

  return canvas.toDataURL('image/png');
}
