# Screenshots

This folder holds the screenshots shown in the [README](../README.md#screenshots).
They are not in the repo yet — this file explains which ones to add, so the
README's screenshot table can be filled in with real images.

## Files to add

| File | What to capture | Suggested setup |
| --- | --- | --- |
| `calculator.png` | The calculator form — region picker, category search, sold price / costs, seller settings | Default view, US region, example values filled in |
| `result-panel.png` | The result panel — net profit, fee breakdown, margin, ROI and break-even price | Same calculation as `calculator.png`, scrolled to the result |
| `compare-regions.png` | The Compare Regions modal — the same sale priced across US / UK / DE / AU / CA | Open the modal from the calculator with the example values |

## How to take them

1. Run the app locally:
   ```bash
   npm install
   npm run dev
   ```
2. Open http://localhost:3000 in a desktop browser at about 1440 × 900.
3. Use the same example for all three shots so they tell one story, for
   example: US, Most Categories, sold price $100, shipping charged $10,
   item cost $50, shipping paid $10.
4. Save as PNG, keep each file reasonably small (aim for under ~500 KB;
   compress or crop if needed), and place it in this folder with exactly
   the filename in the table above.
5. Light mode is fine for all three; a dark-mode shot is optional, not
   required.

Do not include any personal data, API keys or real buyer information in a
screenshot. The example values above are safe to use.
