# Marginly — eBay Fee & Profit Calculator

> Accurate 2026 eBay fee & profit calculator for sellers in the US, UK, Germany, Australia and Canada.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Enter a sold price, your costs and your seller settings, and Marginly shows
exactly what eBay takes — and what you keep. No account, no sign-up, and your
calculations never leave your browser: history is stored only in `localStorage`.

> **Naming note:** the calculation engine inside this codebase is codenamed
> **FeeVibe** — you will see that name in the code, in `localStorage` keys
> (for example `feevibe_calc_history_v1`) and in older deployment URLs.
> The product and this repository are **Marginly**.

## What it calculates

For a single listing (and optionally in bulk), Marginly calculates:

- **Final Value Fee (FVF)** — the category percentage fee, after store and
  seller-level adjustments, tiered: the part of a sale above the
  category's tier threshold is charged at the lower over-tier rate
  (for example 2.35% above $7,500 for most US categories)
- **Per-order fee** — the fixed fee per order ($0.30 / $0.40 in the US, UK
  and Canada; €0.35 / €0.45 in Germany; A$0.30 in Australia)
- **International / cross-border fee** — 1.65% when the buyer is abroad
- **Promoted Listings ad fee** — your ad rate % of the total sale amount
- **UK Regulatory Operating Fee** — 0.42% for UK business sellers
- **Total eBay fees** — the itemised sum of all of the above
- **Net profit, profit margin and ROI** — after item cost, shipping and
  other costs
- **Break-even sold price** — the minimum price at which profit is exactly $0

It also shows a line-by-line breakdown of every fee, so you can see *why*
the total is what it is — not just the number.

## Supported regions

Rates were last verified against eBay Seller Center in **September 2026**.
The "standard rate" below is the base rate for most/general categories in
that region; individual categories differ (see `src/data/ebayRates.ts`).

| Region | Currency | Standard rate | Private sellers |
| --- | --- | --- | --- |
| 🇺🇸 United States (US) | USD ($) | 13.6% | Standard rates apply |
| 🇬🇧 United Kingdom (UK) | GBP (£) | 12.8% business | 0% final value fee |
| 🇩🇪 Germany (DE) | EUR (€) | 12.0% business | 0% final value fee |
| 🇦🇺 Australia (AU) | AUD (A$) | 13.4% | 0% under AU$25k annual volume |
| 🇨🇦 Canada (CA) | CAD (C$) | 13.6% | Standard rates apply |

41 category rates are included across the five regions — for example
electronics at 13.6% in the US, video game consoles at 9.0%, guitars at
6.7%, and sneakers over $150 at 8.0%.

## Features

- **Multi-region calculator** — US, UK, DE, AU and CA, each with its own
  currency, categories and fee rules
- **Category rates** — searchable category picker with per-category base
  rates
- **Store discounts** — Basic, Premium, Anchor and Enterprise Store
  subscriptions use the category's lower per-category store rate
  (for example 13.6% → 12.7% for most US categories, 13.6% → 9.35%
  for computers)
- **Seller-level adjustments** — Top Rated sellers get 10% off the FVF
  percentage; Below Standard sellers incur a 6% surcharge
- **Promoted Listings** — enter your ad rate % and the ad fee is added
- **International sales** — toggle the 1.65% cross-border fee
- **Bulk mode** — multiply revenue, fees and profit by quantity
- **Sales-tax transparency** — optional buyer sales tax (fixed amount or %)
  shown separately from your profit
- **Compare regions** — see the same sale priced across all five
  marketplaces side by side
- **Calculation history** — past calculations saved in your browser
  (`localStorage`), reloadable from the history drawer
- **Share & export** — copy a text breakdown of the result, or download
  it as a result-card image
- **Dark mode** — follows your system preference, with a manual toggle
- **FAQ and source notes** — fee explanations and links to the official
  eBay pages the rates came from, right in the app
- **SEO-ready** — per-region prerendered routes (`/us`, `/uk`, `/de`,
  `/au`, `/ca`), sitemap and `robots.txt` via `scripts/prerender.js`

## Getting started

### Prerequisites

- Node.js 18+ and npm

### Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000 — Vite serves the app on port 3000.

### Build for production

```bash
npm run build    # vite build && node scripts/prerender.js
npm run preview  # serve the production build locally
```

`npm run build` also runs the prerender step, which generates the
per-region static pages and sitemap entries. The build output goes to
`dist/` (git-ignored).

## How the fees are calculated

The engine in `src/utils/calculator.ts` follows a 9-step, non-compounding
pipeline — each step adjusts the rate or adds one fee, in this order:

1. **Base category rate** — the FVF % for the chosen category.
2. **Store rates** — the category's per-category store rate
   (`storeBasePercent` / `storeOverTierPercent`) for Basic, Premium,
   Anchor or Enterprise Store subscribers (flat 0.9-point reduction
   only where a category has no store rate).
3. **Top Rated discount** — the FVF % is multiplied by 0.90 (10% off).
4. **Below Standard surcharge** — the FVF % is multiplied by 1.06
   (6% extra).
5. **Final Value Fee amount** — tiered: the part of
   sold price + shipping charged to the buyer up to the category's tier
   threshold is charged at the adjusted base rate; the part above the
   threshold is charged at the adjusted over-tier rate (for example
   2.35% above $7,500 for most US categories).
6. **Per-order fee** — the fixed fee is added (not affected by discounts).
7. **International fee** — plus 1.65% of the total, if cross-border is on.
8. **Promoted ad fee** — plus ad rate % of the total sale amount.
9. **Total** — all of the above summed, plus the UK 0.42% regulatory fee
   where it applies.

Net profit is then total revenue minus total fees minus item cost,
shipping cost and other costs. ROI is net profit divided by direct costs,
and the break-even price is the sold price at which net profit is zero.

Full detail, worked notes and known limitations:
[`docs/FEE_METHODOLOGY.md`](docs/FEE_METHODOLOGY.md).

## Data sources

Every rate is traced to an official eBay Seller Center page:

| Region | Source |
| --- | --- |
| US | [eBay US Seller Center — Selling fees (2026)](https://www.ebay.com/help/selling/fees-credits-invoices/selling-fees?id=4822) |
| UK | [eBay UK Seller Center — Selling fees (2026)](https://www.ebay.co.uk/help/selling/fees-credits-invoices/selling-fees?id=4822) |
| DE | [eBay DE — Gebühren für gewerbliche Verkäufer (2026)](https://www.ebay.de/help/selling/fees-credits-invoices/gebuehren-fuer-gewerbliche-verkaeufer?id=4822) |
| AU | [eBay Australia — Selling fees (2026)](https://www.ebay.com.au/help/selling/fees-credits-invoices/fees-selling-ebay?id=4364) |
| CA | [eBay Canada — Selling fees (2026)](https://www.ebay.ca/help/selling/fees-credits-invoices/selling-fees?id=4822) |

The rate tables live in [`src/data/ebayRates.ts`](src/data/ebayRates.ts)
(`REGIONS` and `CATEGORIES_BY_REGION`). If eBay changes a rate, that file
is the single place to update it.

## Screenshots

Screenshots are planned and will be added under [`docs/screenshots/`](docs/screenshots/README.md):

| Screenshot | File |
| --- | --- |
| Calculator form | `docs/screenshots/calculator.png` |
| Result panel with fee breakdown | `docs/screenshots/result-panel.png` |
| Compare-regions modal | `docs/screenshots/compare-regions.png` |

## Project structure

```
marginly/
├── public/
│   ├── robots.txt
│   └── sitemap.xml
├── scripts/
│   ├── generate_export.js   # exports the rate tables (JSON/TXT)
│   └── prerender.js         # per-region static pages + SEO meta
├── src/
│   ├── components/          # CalculatorForm, ResultPanel, CompareRegionsModal,
│   │                        # HistoryDrawer, FAQSection, Header, Footer, …
│   ├── data/
│   │   ├── ebayRates.ts     # regions, category rates, store tiers, FAQs
│   │   └── regionContent.ts # per-region SEO content
│   ├── utils/
│   │   └── calculator.ts    # the 9-step fee engine
│   ├── types/index.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── docs/
│   ├── FEE_METHODOLOGY.md
│   └── screenshots/
├── index.html
├── package.json
└── vite.config.ts
```

## Disclaimer

Marginly is an independent estimation tool and is **not affiliated with,
endorsed by, or sponsored by eBay Inc.** eBay changes its fees, category
rates and seller rules regularly, and some figures used here are
approximations (for example the per-category Store rates and the
6% Below Standard surcharge). Treat every result as an estimate and
**verify the current fees on eBay Seller Center before listing or
pricing an item**. Private-seller 0% rules in the UK, Germany and
Australia have conditions and thresholds — check the linked source pages.

## License

MIT — see [LICENSE](LICENSE). Copyright (c) 2026 Aimen Malik.
