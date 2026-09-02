import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Calculation Engine implementation for export
function calculateEbayFees(input) {
  const REGIONS = {
    US: { name: 'United States', currencySymbol: '$', currencyCode: 'USD', fixedOrderFee: 0.30, sourceName: 'eBay US Seller Center Fee Guide (2026)' },
    UK: { name: 'United Kingdom', currencySymbol: '£', currencyCode: 'GBP', fixedOrderFee: 0.30, regulatoryFeeRate: 0.0042, sourceName: 'eBay UK Seller Center Rates & Free Selling Policy (2026)' },
    DE: { name: 'Germany', currencySymbol: '€', currencyCode: 'EUR', fixedOrderFee: 0.35, sourceName: 'eBay DE Gebühren für gewerbliche & private Verkäufer (2026)' },
    AU: { name: 'Australia', currencySymbol: 'A$', currencyCode: 'AUD', fixedOrderFee: 0.30, sourceName: 'eBay Australia Selling Fees Guide (2026)' },
    CA: { name: 'Canada', currencySymbol: 'C$', currencyCode: 'CAD', fixedOrderFee: 0.30, sourceName: 'eBay Canada Selling Fees (2026)' },
  };

  const CATEGORIES = {
    US: {
      'most-categories': { basePercent: 13.6, name: 'Most Categories' },
      'coins-paper-money': { basePercent: 13.25, name: 'Coins & Paper Money' },
    },
    UK: {
      'most-categories-uk': { basePercent: 12.8, name: 'Most Categories (UK)' },
    },
    CA: {
      'ca-standard': { basePercent: 13.6, name: 'Most Categories (Standard Rate)' },
      'ca-coins-paper-money': { basePercent: 13.25, name: 'Coins & Paper Money' },
    },
    AU: {
      'au-standard': { basePercent: 13.4, name: 'Most Categories (AU General)' },
    },
    DE: {
      'de-standard': { basePercent: 12.0, name: 'Standard-Kategorien (DE)' },
    },
  };

  const region = REGIONS[input.region] || REGIONS.US;
  const cats = CATEGORIES[input.region] || CATEGORIES.US;
  const category = cats[input.categoryId] || Object.values(cats)[0];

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

  const baseRatePercent = category.basePercent;
  let fvfRatePercent = baseRatePercent;

  const hasEligibleStore =
    input.storeSubscription === 'basic' ||
    input.storeSubscription === 'premium' ||
    input.storeSubscription === 'anchor' ||
    input.storeSubscription === 'enterprise' ||
    input.sellerType === 'store';

  const storeDiscountPp = !isPrivateSeller && hasEligibleStore ? 0.90 : 0.0;
  if (storeDiscountPp > 0) {
    fvfRatePercent = Math.max(0, fvfRatePercent - storeDiscountPp);
  }

  const isTopRated = !isPrivateSeller && input.sellerLevel === 'top_rated';
  if (isTopRated) {
    fvfRatePercent = fvfRatePercent * 0.90;
  }

  const isBelowStandard = !isPrivateSeller && input.sellerLevel === 'below_standard';
  if (isBelowStandard) {
    fvfRatePercent = fvfRatePercent * 1.05;
  }

  let finalValueFee = 0;
  if (!isPrivateSeller && totalRevenue > 0) {
    finalValueFee = totalRevenue * (fvfRatePercent / 100);
  }

  let perOrderFee = 0;
  if (!isPrivateSeller && totalRevenue > 0) {
    if (input.region === 'US' || input.region === 'CA' || input.region === 'UK') {
      perOrderFee = totalRevenue <= 10.00 ? 0.30 : 0.40;
    } else if (input.region === 'DE') {
      perOrderFee = totalRevenue <= 10.00 ? 0.35 : 0.45;
    } else {
      perOrderFee = region.fixedOrderFee;
    }
  }

  let internationalFee = 0;
  if (totalRevenue > 0 && input.international) {
    internationalFee = totalRevenue * 0.0165;
  }

  const adFee = totalRevenue > 0 && adRatePercent > 0 ? totalRevenue * (adRatePercent / 100) : 0;

  let regulatoryFee = 0;
  if (totalRevenue > 0 && region.regulatoryFeeRate && !isPrivateSeller) {
    regulatoryFee = totalRevenue * region.regulatoryFeeRate;
  }

  const totalFees = Math.max(0, finalValueFee + perOrderFee + regulatoryFee + internationalFee + adFee);
  const totalDirectCosts = itemCost + shippingCost + otherCosts;
  const totalExpenses = totalDirectCosts + totalFees;
  const netProfit = totalRevenue - totalExpenses;
  const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
  const roi = totalDirectCosts > 0 ? (netProfit / totalDirectCosts) * 100 : 0;

  const combinedFeeRate =
    (isPrivateSeller ? 0 : fvfRatePercent / 100) +
    (adRatePercent / 100) +
    (!isPrivateSeller && region.regulatoryFeeRate ? region.regulatoryFeeRate : 0) +
    (input.international ? 0.0165 : 0);

  const orderFeeForBreakEven = isPrivateSeller
    ? 0
    : input.region === 'US' || input.region === 'CA' || input.region === 'UK'
    ? (totalDirectCosts > 9.60 ? 0.40 : 0.30)
    : input.region === 'DE'
    ? (totalDirectCosts > 9.55 ? 0.45 : 0.35)
    : region.fixedOrderFee;

  const fixedCosts = totalDirectCosts + orderFeeForBreakEven;
  let breakEvenPrice = 0;
  if (combinedFeeRate < 1) {
    const breakEvenRevenue = fixedCosts / (1 - combinedFeeRate);
    breakEvenPrice = Math.max(0, breakEvenRevenue - shippingCharged);
  }

  return {
    totalRevenue,
    finalValueFee,
    finalValueFeeRateEffective: isPrivateSeller ? 0 : fvfRatePercent,
    perOrderFee,
    regulatoryFee,
    internationalFee,
    adFee,
    totalFees,
    totalDirectCosts,
    totalExpenses,
    netProfit,
    profitMargin,
    roi,
    breakEvenPrice,
    currencySymbol: region.currencySymbol,
    currencyCode: region.currencyCode,
    sourceName: region.sourceName,
    regionName: region.name,
  };
}

const scenariosByRegion = {
  US: [
    {
      scenarioName: 'US Scenario 1: Standard General (No Store, Above Standard)',
      input: { region: 'US', categoryId: 'most-categories', sellerType: 'standard', storeSubscription: 'none', sellerLevel: 'above_standard', soldPrice: 100, shippingCharged: 10, itemCost: 50, shippingCost: 10, adRatePercent: 0, otherCosts: 0, international: false },
    },
    {
      scenarioName: 'US Scenario 2: Basic Store + Top Rated (10% FVF discount)',
      input: { region: 'US', categoryId: 'most-categories', sellerType: 'standard', storeSubscription: 'basic', sellerLevel: 'top_rated', soldPrice: 100, shippingCharged: 10, itemCost: 50, shippingCost: 10, adRatePercent: 0, otherCosts: 0, international: false },
    },
    {
      scenarioName: 'US Scenario 3: Coins & Paper Money (13.25% specific rate)',
      input: { region: 'US', categoryId: 'coins-paper-money', sellerType: 'standard', storeSubscription: 'none', sellerLevel: 'above_standard', soldPrice: 100, shippingCharged: 10, itemCost: 50, shippingCost: 10, adRatePercent: 0, otherCosts: 0, international: false },
    },
    {
      scenarioName: 'US Scenario 4: Low Value Order ($8 + $1 ship <= $10 threshold)',
      input: { region: 'US', categoryId: 'most-categories', sellerType: 'standard', storeSubscription: 'none', sellerLevel: 'above_standard', soldPrice: 8, shippingCharged: 1, itemCost: 2, shippingCost: 1, adRatePercent: 0, otherCosts: 0, international: false },
    },
    {
      scenarioName: 'US Scenario 5: With 11% Promoted Listings Ad Rate',
      input: { region: 'US', categoryId: 'most-categories', sellerType: 'standard', storeSubscription: 'none', sellerLevel: 'above_standard', soldPrice: 100, shippingCharged: 0, itemCost: 50, shippingCost: 10, adRatePercent: 11, otherCosts: 0, international: false },
    },
  ],
  UK: [
    {
      scenarioName: 'UK Scenario 1: Private Seller (0% FVF Policy)',
      input: { region: 'UK', categoryId: 'most-categories-uk', sellerType: 'private', storeSubscription: 'none', sellerLevel: 'above_standard', soldPrice: 100, shippingCharged: 10, itemCost: 50, shippingCost: 10, adRatePercent: 0, otherCosts: 0, international: false },
    },
    {
      scenarioName: 'UK Scenario 2: Business Seller (12.8% FVF + £0.40 order fee + 0.42% Regulatory fee)',
      input: { region: 'UK', categoryId: 'most-categories-uk', sellerType: 'business', storeSubscription: 'none', sellerLevel: 'above_standard', soldPrice: 100, shippingCharged: 10, itemCost: 50, shippingCost: 10, adRatePercent: 0, otherCosts: 0, international: false },
    },
    {
      scenarioName: 'UK Scenario 3: Business Shop + Top Rated (Basic Shop -0.9pp + Top Rated -10% FVF)',
      input: { region: 'UK', categoryId: 'most-categories-uk', sellerType: 'business', storeSubscription: 'basic', sellerLevel: 'top_rated', soldPrice: 100, shippingCharged: 10, itemCost: 50, shippingCost: 10, adRatePercent: 0, otherCosts: 0, international: false },
    },
    {
      scenarioName: 'UK Scenario 4: Business Low Value Order (£8 + £1 ship <= £10 threshold)',
      input: { region: 'UK', categoryId: 'most-categories-uk', sellerType: 'business', storeSubscription: 'none', sellerLevel: 'above_standard', soldPrice: 8, shippingCharged: 1, itemCost: 2, shippingCost: 1, adRatePercent: 0, otherCosts: 0, international: false },
    },
  ],
  CA: [
    {
      scenarioName: 'CA Scenario 1: Standard General Category (13.6% FVF + C$0.40 order fee)',
      input: { region: 'CA', categoryId: 'ca-standard', sellerType: 'standard', storeSubscription: 'none', sellerLevel: 'above_standard', soldPrice: 100, shippingCharged: 10, itemCost: 50, shippingCost: 10, adRatePercent: 0, otherCosts: 0, international: false },
    },
    {
      scenarioName: 'CA Scenario 2: Basic Store + Top Rated (13.6% -> 12.7% -> 11.43%)',
      input: { region: 'CA', categoryId: 'ca-standard', sellerType: 'standard', storeSubscription: 'basic', sellerLevel: 'top_rated', soldPrice: 100, shippingCharged: 10, itemCost: 50, shippingCost: 10, adRatePercent: 0, otherCosts: 0, international: false },
    },
    {
      scenarioName: 'CA Scenario 3: Coins & Paper Money Category (13.25% specific rate)',
      input: { region: 'CA', categoryId: 'ca-coins-paper-money', sellerType: 'standard', storeSubscription: 'none', sellerLevel: 'above_standard', soldPrice: 100, shippingCharged: 10, itemCost: 50, shippingCost: 10, adRatePercent: 0, otherCosts: 0, international: false },
    },
    {
      scenarioName: 'CA Scenario 4: Low Value Order (C$8 + C$1 ship <= C$10 threshold)',
      input: { region: 'CA', categoryId: 'ca-standard', sellerType: 'standard', storeSubscription: 'none', sellerLevel: 'above_standard', soldPrice: 8, shippingCharged: 1, itemCost: 2, shippingCost: 1, adRatePercent: 0, otherCosts: 0, international: false },
    },
  ],
  AU: [
    {
      scenarioName: 'AU Scenario 1: Private Seller Under AU$25k Threshold (0% FVF Exemption)',
      input: { region: 'AU', categoryId: 'au-standard', sellerType: 'private', storeSubscription: 'none', sellerLevel: 'above_standard', soldPrice: 100, shippingCharged: 10, itemCost: 50, shippingCost: 10, adRatePercent: 0, otherCosts: 0, international: false },
    },
    {
      scenarioName: 'AU Scenario 2: Standard Seller >AU$25k (13.4% FVF + A$0.30 fixed order fee)',
      input: { region: 'AU', categoryId: 'au-standard', sellerType: 'standard', storeSubscription: 'none', sellerLevel: 'above_standard', soldPrice: 100, shippingCharged: 10, itemCost: 50, shippingCost: 10, adRatePercent: 0, otherCosts: 0, international: false },
    },
    {
      scenarioName: 'AU Scenario 3: Featured Store + Top Rated (A$110 total sale)',
      input: { region: 'AU', categoryId: 'au-standard', sellerType: 'standard', storeSubscription: 'basic', sellerLevel: 'top_rated', soldPrice: 100, shippingCharged: 10, itemCost: 50, shippingCost: 10, adRatePercent: 0, otherCosts: 0, international: false },
    },
  ],
  DE: [
    {
      scenarioName: 'DE Scenario 1: Privatverkäufer (0% Verkaufsprovision)',
      input: { region: 'DE', categoryId: 'de-standard', sellerType: 'private', storeSubscription: 'none', sellerLevel: 'above_standard', soldPrice: 100, shippingCharged: 10, itemCost: 50, shippingCost: 10, adRatePercent: 0, otherCosts: 0, international: false },
    },
    {
      scenarioName: 'DE Scenario 2: Gewerblicher Verkäufer (€110 total > 10 € threshold -> 0,45 € Bestellgebühr)',
      input: { region: 'DE', categoryId: 'de-standard', sellerType: 'business', storeSubscription: 'none', sellerLevel: 'above_standard', soldPrice: 100, shippingCharged: 10, itemCost: 50, shippingCost: 10, adRatePercent: 0, otherCosts: 0, international: false },
    },
    {
      scenarioName: 'DE Scenario 3: Basis Shop + Top-Bewertung (110 € Verkauf -> 0,45 € Bestellgebühr)',
      input: { region: 'DE', categoryId: 'de-standard', sellerType: 'business', storeSubscription: 'basic', sellerLevel: 'top_rated', soldPrice: 100, shippingCharged: 10, itemCost: 50, shippingCost: 10, adRatePercent: 0, otherCosts: 0, international: false },
    },
    {
      scenarioName: 'DE Scenario 4: Gewerblich Low-Value Order (€8 + €1 ship = €9 <= 10 € threshold -> 0,35 € Bestellgebühr)',
      input: { region: 'DE', categoryId: 'de-standard', sellerType: 'business', storeSubscription: 'none', sellerLevel: 'above_standard', soldPrice: 8, shippingCharged: 1, itemCost: 2, shippingCost: 1, adRatePercent: 0, otherCosts: 0, international: false },
    },
  ],
};

const fullResults = {};
let textReport = '========================================================================================\n';
textReport += '           FEEVIBE — 5 REGIONS VERIFIED CALCULATION EXPORT (2026 RATES)          \n';
textReport += '========================================================================================\n\n';

Object.keys(scenariosByRegion).forEach((regionId) => {
  const scList = scenariosByRegion[regionId];
  const firstRes = calculateEbayFees(scList[0].input);
  textReport += `########################################################################################\n`;
  textReport += `  REGION: ${firstRes.regionName} (${regionId}) — Currency: ${firstRes.currencySymbol} (${firstRes.currencyCode})\n`;
  textReport += `  Official Source: ${firstRes.sourceName}\n`;
  textReport += `########################################################################################\n\n`;

  fullResults[regionId] = [];

  scList.forEach((sc) => {
    const res = calculateEbayFees(sc.input);
    const sym = res.currencySymbol;

    fullResults[regionId].push({
      scenario: sc.scenarioName,
      input: sc.input,
      output: {
        totalRevenue: res.totalRevenue,
        finalValueFeeRateEffective: `${res.finalValueFeeRateEffective.toFixed(3)}%`,
        finalValueFee: res.finalValueFee,
        perOrderFee: res.perOrderFee,
        regulatoryFee: res.regulatoryFee,
        internationalFee: res.internationalFee,
        adFee: res.adFee,
        totalFees: res.totalFees,
        directCosts: res.totalDirectCosts,
        netProfit: res.netProfit,
        profitMargin: `${res.profitMargin.toFixed(2)}%`,
        roi: `${res.roi.toFixed(2)}%`,
        breakEvenPrice: res.breakEvenPrice,
      },
    });

    textReport += `>>> ${sc.scenarioName}\n`;
    textReport += `----------------------------------------------------------------------------------------\n`;
    textReport += `  [INPUTS]\n`;
    textReport += `    • Sold Price:          ${sym}${sc.input.soldPrice.toFixed(2)}\n`;
    textReport += `    • Shipping Charged:    ${sym}${sc.input.shippingCharged.toFixed(2)}\n`;
    textReport += `    • Total Sale Revenue:  ${sym}${res.totalRevenue.toFixed(2)}\n`;
    textReport += `    • Item Cost:           ${sym}${sc.input.itemCost.toFixed(2)}\n`;
    textReport += `    • Shipping Cost Paid:  ${sym}${sc.input.shippingCost.toFixed(2)}\n`;
    textReport += `    • Seller Type:         ${sc.input.sellerType}\n`;
    textReport += `    • Store Subscription:  ${sc.input.storeSubscription}\n`;
    textReport += `    • Performance Level:   ${sc.input.sellerLevel}\n`;
    textReport += `    • Promoted Ad Rate:    ${sc.input.adRatePercent}%\n\n`;

    textReport += `  [CALCULATED RESULTS]\n`;
    textReport += `    • Effective FVF Rate:  ${res.finalValueFeeRateEffective.toFixed(3)}%\n`;
    textReport += `    • Final Value Fee:     ${sym}${res.finalValueFee.toFixed(2)}\n`;
    textReport += `    • Fixed Per-Order Fee: ${sym}${res.perOrderFee.toFixed(2)}\n`;
    if (res.regulatoryFee > 0) {
      textReport += `    • Regulatory Fee:      ${sym}${res.regulatoryFee.toFixed(2)} (0.42% UK)\n`;
    }
    if (res.internationalFee > 0) {
      textReport += `    • International Fee:   ${sym}${res.internationalFee.toFixed(2)} (1.65%)\n`;
    }
    if (res.adFee > 0) {
      textReport += `    • Promoted Ad Fee:     ${sym}${res.adFee.toFixed(2)} (${sc.input.adRatePercent}%)\n`;
    }
    textReport += `    • Total eBay Fees:     ${sym}${res.totalFees.toFixed(2)}\n`;
    textReport += `    • Total Direct Costs:  ${sym}${res.totalDirectCosts.toFixed(2)}\n`;
    textReport += `    ------------------------------------------------------------------------------------\n`;
    textReport += `    • NET PROFIT:          ${sym}${res.netProfit.toFixed(2)}\n`;
    textReport += `    • Profit Margin:       ${res.profitMargin.toFixed(2)}%\n`;
    textReport += `    • ROI:                 ${res.roi.toFixed(2)}%\n`;
    textReport += `    • Break-Even Price:    ${sym}${res.breakEvenPrice.toFixed(2)}\n`;
    textReport += `\n`;
  });
  textReport += `\n`;
});

const rootDir = path.resolve(__dirname, '..');
const outputPathJson = path.join(rootDir, 'feevibe_all_regions_export.json');
const outputPathTxt = path.join(rootDir, 'feevibe_all_regions_export.txt');

fs.writeFileSync(outputPathJson, JSON.stringify(fullResults, null, 2), 'utf-8');
fs.writeFileSync(outputPathTxt, textReport, 'utf-8');

console.log('Saved JSON export to:', outputPathJson);
console.log('Saved Text export to:', outputPathTxt);
