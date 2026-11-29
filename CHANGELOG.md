# Changelog

All notable changes to Marginly are documented here. The format is based
on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Fixed

- **Tiered FVF rates are now applied.** The rate tables always stored
  per-category tier thresholds (`tierThreshold` / `overTierPercent`),
  but the engine charged the whole sale at the base rate. Now the part
  of a sale up to the threshold is charged at the base rate and the
  part above it at the over-tier rate — for example 13.6% up to $7,500,
  then 2.35%, for most US categories. Store, Top Rated and Below
  Standard adjustments apply to both tier rates, and the break-even
  price is solved piecewise across the threshold.
- **Below Standard surcharge is 6%, not 5%.** The engine multiplied
  the FVF % by 1.05 while `SELLER_PERFORMANCE_LEVELS` in
  `ebayRates.ts` describes a +6% surcharge. The multiplier is now
  1.06, and every label, tooltip and doc that said 5% now says 6%.

### Added

- **Calculator test suite** — Vitest (`npm test`) with 16 tests covering
  the documented worked example, tiered rates (including the threshold
  boundary), store / Top Rated / Below Standard adjustments, private
  sellers, international and ad fees, and break-even.
- **CI workflow** — GitHub Actions runs `npm ci`, `npm test` and
  `npm run build` on pushes and pull requests to `main`.

## [1.0.0] — 2026-09-02

### Added

- Initial release: eBay fee & profit calculator for US, UK, DE, AU
  and CA sellers — multi-region rates, category picker, store and
  seller-level adjustments, compare-regions mode, history, bulk mode,
  sales-tax transparency, dark mode, FAQ and per-region prerendered
  routes with sitemap and `robots.txt`.
- Fixed unverified UK sub-rates; added dynamic canonical URLs and
  preview `noindex` protection.

### Added (2026-11-29, docs and packaging)

- README, MIT LICENSE, fee methodology doc (`docs/FEE_METHODOLOGY.md`)
  and screenshots guide; package renamed to `marginly`.
