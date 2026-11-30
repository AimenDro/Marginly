# Fee methodology

How Marginly turns a listing into a fee and profit figure. This is the
full version of the summary in the [README](../README.md#how-the-fees-are-calculated).
The implementation is [`src/utils/calculator.ts`](../src/utils/calculator.ts)
(`calculateEbayFees`); if this document and the code ever disagree, the code
is what the app actually does.

Rates: [`src/data/ebayRates.ts`](../src/data/ebayRates.ts), last verified
against eBay Seller Center in **September 2026**.

## The 9-step pipeline

The engine is non-compounding: each step adjusts the rate or adds one fee,
in this order. "Total sale amount" below always means
**sold price + shipping charged to the buyer**.

1. **Base category rate.** The final value fee (FVF) % for the chosen
   category in the chosen region — for example 13.6% for most categories
   in the US, 12.8% for UK business sellers, 12.0% for German business
   sellers, 13.4% in Australia, 13.6% in Canada.
2. **Store rates.** For Basic, Premium, Anchor or Enterprise Store
   subscribers (or the "Store Subscriber" seller type), the FVF % is
   the category's per-category store rate (`storeBasePercent` /
   `storeOverTierPercent` in the rate card) instead of the standard
   rate — for example 12.7% instead of 13.6% for most US categories,
   but 9.35% instead of 13.6% for computers. Starter Store and no
   store get no discount. A category with no store rate in the data
   falls back to a flat 0.9-point reduction.
3. **Top Rated discount.** For Top Rated sellers, multiply the FVF %
   by 0.90 (10% off the percentage only — not off the fixed fee).
4. **Below Standard surcharge.** For Below Standard sellers, multiply
   the FVF % by 1.06 (6% extra, matching the +6% in SELLER_PERFORMANCE_LEVELS).
5. **Final Value Fee amount, tiered.** The part of the total sale
   amount up to the category's tier threshold is charged at the
   adjusted base rate; the part above the threshold is charged at the
   adjusted over-tier rate. For example, US "Most Categories" charges
   13.6% on the first $7,500 and 2.35% above it, so a $8,000 sale pays
   $7,500 × 13.6% + $500 × 2.35% = $1,031.75. A category with no
   threshold charges the whole amount at the base rate. The
   per-category store rates and the Top Rated / Below Standard
   adjustments apply to both tier rates. Private sellers in the UK and Germany, and
   Australian private sellers under the AU$25k threshold, pay 0% FVF
   here.
6. **Per-order fee.** A fixed fee added on top, unaffected by any
   discount:

   | Region | Order ≤ 10.00 | Order > 10.00 |
   | --- | --- | --- |
   | US, UK (business), CA | $0.30 / £0.30 / C$0.30 | $0.40 / £0.40 / C$0.40 |
   | DE | €0.35 | €0.45 |
   | AU | A$0.30 | A$0.30 |

   A category may override this with its own `perOrderFeeOverride`.
7. **International fee.** If the cross-border toggle is on, plus **1.65%**
   of the total sale amount.
8. **Promoted Listings ad fee.** Plus **ad rate %** of the total sale
   amount (only when an ad rate is entered).
9. **Total eBay fees.** The sum of steps 5–8, plus the **UK Regulatory
   Operating Fee of 0.42%** of the total sale amount for UK business
   sellers.

## Profit, margin, ROI and break-even

- **Total revenue** = sold price + shipping charged to the buyer.
- **Total direct costs** = item cost + actual shipping paid + other costs.
- **Net profit** = total revenue − total eBay fees − total direct costs.
- **Profit margin** = net profit ÷ total revenue.
- **ROI** = net profit ÷ total direct costs.
- **Break-even sold price** = the sold price at which net profit is
  exactly zero, solving
  `(direct costs + per-order fee) ÷ (1 − combined fee rate) − shipping charged`,
  where the combined fee rate is the effective FVF % + ad rate % +
  regulatory rate (if any) + 1.65% (if international).

Buyer sales tax, when enabled, is shown separately: it is added to the
amount charged to the buyer but is **not** counted as seller revenue or
profit.

## Worked example

US, "Most Categories", standard seller, no store, Above Standard,
no international sale, no ads:

| Input | Value |
| --- | --- |
| Sold price | $100.00 |
| Shipping charged to buyer | $10.00 |
| Item cost | $50.00 |
| Actual shipping paid | $10.00 |
| Other costs | $0.00 |

| Step | Calculation | Result |
| --- | --- | --- |
| 1–4. Effective FVF % | 13.6% (no store / Top Rated / Below Standard adjustment) | 13.6% |
| 5. Final Value Fee | 13.6% × $110.00 | $14.96 |
| 6. Per-order fee | $110.00 > $10.00 | $0.40 |
| 7–8. International / ad fees | not enabled | $0.00 |
| 9. Total eBay fees | $14.96 + $0.40 | **$15.36** |
| Net profit | $110.00 − $15.36 − $50.00 − $10.00 | **$34.64** |
| Profit margin | $34.64 ÷ $110.00 | 31.5% |
| ROI | $34.64 ÷ $60.00 | 57.7% |
| Break-even price | $60.40 ÷ (1 − 0.136) − $10.00 | **$59.91** |

## Known limitations

- **Store rates are per-category, still approximate.** The engine now
  uses the per-category store rates (`storeBasePercent` /
  `storeOverTierPercent`) from the rate card, falling back to a flat
  0.9-point reduction only for a category with no store rate. Those
  rates are themselves a snapshot from September 2026 — eBay's real
  store rates vary by category and change over time, so verify against
  the source pages in the README before relying on a figure.
- **Below Standard surcharge now matches the data.** The engine applies
  ×1.06 (6%), the same surcharge described in
  `SELLER_PERFORMANCE_LEVELS` in `ebayRates.ts`.
- **Private sellers still pay some fees.** The 0% FVF exemption covers
  the final value fee and the per-order fee only; international and
  Promoted Listings ad fees still apply if those options are on.
- **Static rates, no live eBay API.** Rates are a snapshot from
  September 2026. eBay changes fees regularly — re-verify against the
  source pages in the README before relying on a figure, and update
  `src/data/ebayRates.ts` when a rate changes.
