import { RegionId } from '../types';

export interface FAQItem {
  question: string;
  answer: string;
}

export interface WorkedExampleCard {
  title: string;
  badge: string;
  badgeType: 'emerald' | 'brand' | 'neutral';
  revenue: string;
  costs: string;
  fees: string;
  netProfit: string;
  margin: string;
}

export interface RegionPageContent {
  regionId: RegionId;
  slug: string;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  h1: string;
  subtitle: string;
  introText: string;
  howFeesWork: {
    heading: string;
    content: string[];
    bulletPoints: string[];
  };
  storeSavings: {
    heading: string;
    description: string;
    tiers: { name: string; discountText: string; bestFor: string }[];
  };
  topRatedInfo: {
    heading: string;
    description: string;
    qualificationRules: string[];
  };
  workedExample: {
    title: string;
    scenarioText: string;
    card1: WorkedExampleCard;
    card2: WorkedExampleCard;
    takeaway: string;
  };
  tipsToReduceFees: string[];
  faqs: FAQItem[];
}

export const REGION_SEO_DATA: Record<RegionId, RegionPageContent> = {
  US: {
    regionId: 'US',
    slug: 'us',
    metaTitle: 'eBay Fee Calculator US 2026 — Free & Accurate | FeeVibe',
    metaDescription:
      'Calculate your exact eBay US selling fees and net profit instantly. Covers 13.6% standard FVF, Store subscriptions, Top Rated 10% discount, and Promoted Listings. Updated Sep 2026.',
    canonicalUrl: 'https://feevibe.com/us',
    h1: 'eBay US Fee Calculator — Calculate Final Value Fees & Seller Profit',
    subtitle:
      'Official 2026 fee calculator for eBay.com US sellers. Compute variable Final Value Fees, store tier savings, Promoted Listings ad rates, and break-even targets.',
    introText:
      'Selling on eBay.com requires a clear understanding of managed payment fees, store subscriptions, and category rate thresholds. FeeVibe computes your exact net profit down to the cent.',
    howFeesWork: {
      heading: 'How eBay US Fees Work in 2026',
      content: [
        'eBay US assesses a Final Value Fee consisting of a category percentage rate plus a tiered fixed per-order fee on the total transaction amount.',
      ],
      bulletPoints: [
        'Standard General Rate (13.6%): Covers most everyday categories including electronics, home & garden, clothing, and toys.',
        'Tiered Fixed Order Fee: Orders $10.00 or less incur a $0.30 fee; orders over $10.00 incur a $0.40 fee.',
        'Store Subscription: Basic, Premium, Anchor, and Enterprise store subscribers get lower per-category store rates on FVF.',
        'Top Rated Seller (10% Off FVF): US sellers meeting Top Rated Plus criteria receive a 10% discount on the FVF percentage portion.',
      ],
    },
    storeSavings: {
      heading: 'eBay US Store Subscription Savings',
      description:
        'Subscribing to a Basic, Premium, Anchor, or Enterprise Store provides lower category rates and thousands of monthly zero-insertion-fee listings.',
      tiers: [
        { name: 'Starter Store', discountText: '0% FVF discount (Standard 13.6%)', bestFor: 'Low volume sellers starting out' },
        { name: 'Basic Store', discountText: 'Lower per-category store rates (e.g., 13.6% → 12.7% for most categories) + 1,000 listings', bestFor: 'Active sellers with 250+ items' },
        { name: 'Premium Store', discountText: 'Lower per-category store rates + 10,000 listings', bestFor: 'High inventory volume sellers' },
        { name: 'Anchor Store', discountText: 'Lower per-category store rates + 25,000 listings & Concierge', bestFor: 'High-scale enterprise sellers' },
      ],
    },
    topRatedInfo: {
      heading: 'US Top Rated Seller Discount',
      description: 'Top Rated Sellers in the US enjoy a 10% discount on Final Value Fees for listings offering qualifying 1-day handling and 30-day returns.',
      qualificationRules: [
        'Active US seller account with at least 100 transactions and $1,000 in sales over 12 months.',
        'Tracking uploaded within stated handling time on 95%+ of transactions.',
        'Defect rate below 0.5% and late shipment rate below 3%.',
      ],
    },
    workedExample: {
      title: 'Worked Example: $110 US Sale Step-by-Step',
      scenarioText: 'Sold Price $100.00 + Shipping Charged $10.00 ($110.00 total). Item Cost $50.00, Shipping Paid $10.00.',
      card1: {
        title: 'Standard / No Store Result',
        badge: 'Standard 13.6% FVF',
        badgeType: 'neutral',
        revenue: '$110.00',
        costs: '$60.00 ($50 item + $10 shipping)',
        fees: '$15.36 (FVF 13.6% $14.96 + Order Fee $0.40)',
        netProfit: '$34.64',
        margin: '31.5% Margin (57.7% ROI)',
      },
      card2: {
        title: 'Basic Store + Top Rated Result',
        badge: 'Discounted 11.43% FVF',
        badgeType: 'brand',
        revenue: '$110.00',
        costs: '$60.00 ($50 item + $10 shipping)',
        fees: '$12.97 (FVF 11.43% $12.57 + Order Fee $0.40)',
        netProfit: '$37.03',
        margin: '33.7% Margin (61.7% ROI)',
      },
      takeaway: 'Standard sellers net $34.64, while Basic Store + Top Rated sellers increase profit to $37.03 on the same sale.',
    },
    tipsToReduceFees: [
      'Maintain Top Rated Plus status for 10% off FVF percentage.',
      'Consider a Basic Store once your monthly sales are consistent enough that the lower store rates would exceed the monthly subscription cost (typically $2,500+/month in gross sales for most sellers).',
      'Use calculated shipping or build shipping into item price.',
      'Monitor Promoted Listings ROAS.',
    ],
    faqs: [
      {
        question: 'What is the standard eBay US selling fee in 2026?',
        answer: 'The standard Final Value Fee for most general categories is 13.6% plus $0.30 (orders <= $10) or $0.40 (orders > $10).',
      },
      {
        question: 'How does the tiered $0.30 vs $0.40 fixed per-order fee work in the US?',
        answer: 'eBay charges $0.30 for orders with a total value (item price + shipping charged) of $10.00 or less, and $0.40 for orders exceeding $10.00.',
      },
      {
        question: 'Does Top Rated seller discount apply to shipping charges or fixed fees?',
        answer: 'The 10% Top Rated discount applies to the Final Value Fee percentage portion assessed on item price and shipping, but does not discount the $0.30/$0.40 fixed per-order fee.',
      },
    ],
  },
  UK: {
    regionId: 'UK',
    slug: 'uk',
    metaTitle: 'eBay Fee Calculator UK 2026 — Free & Accurate | FeeVibe',
    metaDescription:
      'Calculate your exact eBay UK selling fees and net profit instantly. Covers 0% private seller fees, business Final Value Fees, Shop discounts, and 0.42% regulatory operating fees. Updated Sep 2026.',
    canonicalUrl: 'https://feevibe.com/uk',
    h1: 'eBay UK Fee Calculator — Calculate Final Value Fees & Seller Profit',
    subtitle:
      'Official 2026 fee calculator for eBay.co.uk sellers. Accurately calculate Final Value Fees, private seller 0% rates, business shop tiers, regulatory charges, and true take-home profit.',
    introText:
      'Whether you are clearing out personal items as a private individual or operating a high-volume multi-channel business on eBay.co.uk, knowing your exact fee structure is vital. FeeVibe delivers instant, real-time mathematical breakdowns for British sellers based on official eBay UK policy rate cards.',
    howFeesWork: {
      heading: 'How eBay UK Fees Work in 2026 (Private vs. Business)',
      content: [
        'Selling on eBay in the United Kingdom changed fundamentally with eBay’s landmark elimination of Final Value Fees for private sellers across most consumer categories. However, distinct rules apply depending on whether your account is classified as Private or Business.',
        'Here is the exact breakdown of standard selling fees across both seller types in the UK:',
      ],
      bulletPoints: [
        'Private Sellers (0% Standard FVF): Individual non-business sellers pay 0% Final Value Fees and £0.00 insertion charges across almost all categories (with exclusions for Motors/vehicles).',
        'Business Sellers (12.8% Standard FVF): Registered UK business sellers pay a variable category commission (typically 12.8% on the first £5,000, 3.0% thereafter) calculated on the total sale price plus postage charged.',
        'Tiered Fixed Per-Order Fee: For business transactions, eBay assesses £0.30 for total orders up to £10.00, and £0.40 for orders exceeding £10.00.',
        'UK Regulatory Operating Fee (0.42%): Commercial sales are subject to an additional 0.42% fee to cover UK digital services and regulatory compliance expenses.',
        'Promoted Listings Standard: Optional pay-per-sale advertising rate calculated as (Sold Price + Postage Charged) × Ad Rate %.',
      ],
    },
    storeSavings: {
      heading: 'eBay UK Shop Subscription Savings',
      description:
        'eBay UK business sellers who subscribe to an eBay Shop benefit from lower per-category variable rates in addition to bundled monthly free listing allowances.',
      tiers: [
        { name: 'No Shop / Starter', discountText: '0% FVF discount (Standard 12.8%)', bestFor: 'Casual or starting business accounts' },
        { name: 'Basic Shop', discountText: 'Lower per-category store rates (~11.9% variable) + inclusive listings', bestFor: 'Growing sellers with fixed-price inventory' },
        { name: 'Featured Shop', discountText: 'Lower per-category store rates + expanded listing allowance', bestFor: 'Established sellers with steady monthly volume' },
        { name: 'Anchor Shop', discountText: 'Lower per-category store rates + enterprise listing allowance & concierge', bestFor: 'High-volume brands and enterprise retailers' },
      ],
    },
    topRatedInfo: {
      heading: 'Top Rated Seller 10% FVF Discount in the UK',
      description:
        'eBay UK sellers who achieve Top Rated status and offer qualifying delivery terms receive an exclusive 10% discount applied directly to the Final Value Fee percentage portion of their sales.',
      qualificationRules: [
        'Active eBay UK seller account with consistent trading history over trailing 12 months.',
        'At least 100 transactions and £1,000+ in sales to UK buyers.',
        'Maintain a late delivery rate below 3% and defect rate below 0.5% (tracked in Seller Hub).',
        'Offer 1-day or same-day dispatch with tracked delivery and minimum 30-day returns for Top Rated Plus badge eligibility (exact criteria subject to Seller Hub category standards).',
      ],
    },
    workedExample: {
      title: 'Worked Example: £110 UK Sale Step-by-Step',
      scenarioText:
        'Let’s walk through a realistic example: Selling an item for £100.00 with £10.00 shipping charged to the buyer (£110.00 total revenue). Your item acquisition cost is £50.00 and you paid £10.00 for Royal Mail tracked postage.',
      card1: {
        title: 'Private Seller Result',
        badge: '0% FVF Active',
        badgeType: 'emerald',
        revenue: '£110.00',
        costs: '£60.00 (£50 item + £10 shipping)',
        fees: '£0.00 (0% FVF Private Initiative)',
        netProfit: '£50.00',
        margin: '45.5% Margin (83.3% ROI)',
      },
      card2: {
        title: 'Business Seller Result',
        badge: 'Standard Managed',
        badgeType: 'brand',
        revenue: '£110.00',
        costs: '£60.00 (£50 item + £10 shipping)',
        fees: '£14.94 (FVF £14.08 + Order Fee £0.40 + Regulatory £0.46)',
        netProfit: '£35.06',
        margin: '31.9% Margin (58.4% ROI)',
      },
      takeaway:
        'As shown above, a private seller pockets a clean £50.00 profit on this £110 sale, whereas a standard UK business seller incurs £14.94 in combined eBay fees, yielding £35.06 net profit with a break-even threshold of £59.60.',
    },
    tipsToReduceFees: [
      'Utilize Private Selling Allowances: If selling personal, pre-owned belongings, list via a private account to retain 100% of your selling price with 0% FVF.',
      'Attain Top Rated Status: UK business sellers qualify for an immediate 10% reduction on variable Final Value Fees by meeting dispatch and tracking criteria.',
      'Consider an eBay Shop once monthly sales volume is consistent enough that the lower store rates and inclusive listing allotments exceed the monthly subscription cost (typically £2,000–£2,500+/month).',
      'Optimize Promoted Ad Rates: Instead of setting high default ad percentages (e.g. 10%+), test dynamic bid caps between 2% and 4% for competitive visibility without eroding margins.',
      'Accurate Royal Mail Package Dimensions: Package efficiently to ensure parcels stay within Small Parcel limits rather than triggering Medium Parcel pricing surcharges.',
    ],
    faqs: [
      {
        question: 'Do UK private sellers really pay 0% selling fees on eBay?',
        answer:
          'Yes. Under eBay UK’s updated fee policy, private individuals selling non-commercial personal items pay 0% Final Value Fees and no insertion fees across standard consumer categories. Only specialized categories like eBay Motors (vehicles) incur standard listing charges.',
      },
      {
        question: 'What is the 0.42% UK Regulatory Operating Fee?',
        answer:
          'The 0.42% Regulatory Operating Fee is assessed on UK commercial/business sales to cover the costs associated with increased UK regulatory compliance, digital services taxes, and consumer protection mandates.',
      },
      {
        question: 'How does the £0.30 vs £0.40 fixed per-order fee work in the UK?',
        answer:
          'For business transactions, eBay charges a fixed per-order fee based on the total sale value (Item Price + Postage): orders up to £10.00 are charged £0.30, while orders over £10.00 are charged £0.40.',
      },
      {
        question: 'Does the 10% Top Rated discount apply to the fixed order fee?',
        answer:
          'No. The Top Rated 10% discount applies strictly to the variable Final Value Fee percentage portion. Fixed per-order fees (£0.30/£0.40) and regulatory operating fees remain unaffected.',
      },
      {
        question: 'How is Promoted Listings Standard calculated in the UK?',
        answer:
          'Promoted Listings Standard fee is calculated as: (Sold Price + Postage Charged to Buyer) × (Selected Ad Rate % / 100), and is only charged when a buyer clicks your promoted ad and purchases within 30 days.',
      },
    ],
  },
  CA: {
    regionId: 'CA',
    slug: 'ca',
    metaTitle: 'eBay Fee Calculator Canada 2026 — Free & Accurate | FeeVibe',
    metaDescription: 'Calculate your exact eBay Canada selling fees and net profit in CAD. Up to date for 2026.',
    canonicalUrl: 'https://feevibe.com/ca',
    h1: 'eBay Canada Fee Calculator — Calculate Final Value Fees & Seller Profit',
    subtitle: 'Official 2026 fee calculator for eBay.ca sellers in Canadian Dollars (CAD).',
    introText: 'Easily calculate eBay Canada selling fees, store discounts, and net profits in CAD.',
    howFeesWork: {
      heading: 'How eBay Canada Fees Work',
      content: ['eBay Canada uses a similar tiered fee schedule as the US with CAD currency amounts.'],
      bulletPoints: [
        'Standard Category Rate: 13.6% on first C$7,500 (13.25% Coins & Paper Money).',
        'Tiered Fixed Order Fee: C$0.30 for orders <= C$10.00; C$0.40 for orders > C$10.00.',
        'Store Subscription: Basic, Premium, Anchor stores receive lower per-category store rates on FVF.',
        'Top Rated Seller: 10% discount on the FVF percentage portion.',
      ],
    },
    storeSavings: {
      heading: 'eBay Canada Store Savings',
      description: 'Store subscribers receive discounted category fees in CAD.',
      tiers: [
        { name: 'Basic Store', discountText: 'Lower per-category store rates + 1,000 listings', bestFor: 'Active Canadian sellers' },
        { name: 'Premium Store', discountText: 'Lower per-category store rates + 10,000 listings', bestFor: 'High volume sellers' },
      ],
    },
    topRatedInfo: {
      heading: 'Top Rated Seller Status in Canada',
      description: 'Canadian Top Rated sellers receive a 10% discount on FVF percentage.',
      qualificationRules: ['100 transactions and C$1,250 in sales.'],
    },
    workedExample: {
      title: 'Worked Example: C$110 Canada Sale',
      scenarioText: 'Sold C$100.00 + C$10.00 shipping ($110.00 total revenue). C$50.00 item cost, C$10.00 shipping paid ($60.00 costs).',
      card1: {
        title: 'Standard / No Store Result',
        badge: 'Standard 13.6% FVF',
        badgeType: 'neutral',
        revenue: 'C$110.00',
        costs: 'C$60.00',
        fees: 'C$15.36 (FVF 13.6% C$14.96 + Order Fee C$0.40)',
        netProfit: 'C$34.64',
        margin: '31.5% Margin (57.7% ROI)',
      },
      card2: {
        title: 'Basic Store + Top Rated Result',
        badge: 'Discounted 11.43% FVF',
        badgeType: 'brand',
        revenue: 'C$110.00',
        costs: 'C$60.00',
        fees: 'C$12.97 (Basic Store + Top Rated FVF 11.43% C$12.57 + Order Fee C$0.40)',
        netProfit: 'C$37.03',
        margin: '33.7% Margin (61.7% ROI)',
      },
      takeaway: 'Standard fee calculation in CAD matches official eBay.ca schedules.',
    },
    tipsToReduceFees: ['Qualify for Top Rated Canada.', 'Use Canada Post commercial discounts.'],
    faqs: [{ question: 'What are eBay Canada standard fees?', answer: '13.6% standard category rate plus C$0.30 (orders <= C$10) or C$0.40 (orders > C$10).' }],
  },
  AU: {
    regionId: 'AU',
    slug: 'au',
    metaTitle: 'eBay Fee Calculator Australia 2026 — Free & Accurate | FeeVibe',
    metaDescription: 'Calculate your exact eBay Australia selling fees and net profit in AUD. Up to date for 2026.',
    canonicalUrl: 'https://feevibe.com/au',
    h1: 'eBay Australia Fee Calculator — Calculate Final Value Fees & Seller Profit',
    subtitle: 'Official 2026 fee calculator for eBay.com.au Australian sellers.',
    introText: 'Calculate exact selling fees on eBay Australia with AU$25,000 threshold and store savings.',
    howFeesWork: {
      heading: 'How eBay Australia Fees Work',
      content: ['eBay Australia applies category fees plus A$0.30 fixed fee per order.'],
      bulletPoints: ['Standard Rate: 13.4% on first A$4,000, tiered thereafter.', 'Exemption: Australian private sellers under AU$25k volume pay 0% FVF.'],
    },
    storeSavings: {
      heading: 'eBay Australia Store Subscriptions',
      description: 'Featured and Anchor stores reduce commission rates.',
      tiers: [{ name: 'Featured Store', discountText: 'Reduced FVF', bestFor: 'Active AU sellers' }],
    },
    topRatedInfo: {
      heading: 'Top Rated Seller in Australia',
      description: '10% discount on FVF for Australian Top Rated sellers.',
      qualificationRules: ['100 sales and A$1,500 in sales to Australian buyers.'],
    },
    workedExample: {
      title: 'Worked Example: A$110 Australia Sale',
      scenarioText: 'Sold A$100.00 + A$10.00 postage (A$110.00 total). A$50.00 item cost, A$10.00 postage paid (A$60.00 costs).',
      card1: {
        title: 'Standard Seller Result',
        badge: 'Standard 13.4% FVF',
        badgeType: 'neutral',
        revenue: 'A$110.00',
        costs: 'A$60.00',
        fees: 'A$15.04 (FVF 13.4% A$14.74 + Order Fee A$0.30)',
        netProfit: 'A$34.96',
        margin: '31.8% Margin (58.3% ROI)',
      },
      card2: {
        title: 'Featured Store + Top Rated Result',
        badge: 'Discounted 11.25% FVF',
        badgeType: 'brand',
        revenue: 'A$110.00',
        costs: 'A$60.00',
        fees: 'A$12.68 (FVF 11.25% A$12.38 + Order Fee A$0.30)',
        netProfit: 'A$37.32',
        margin: '33.9% Margin (62.2% ROI)',
      },
      takeaway: 'Australian sellers save with flat A$0.30 order fees, store discounts, and Top Rated status.',
    },
    tipsToReduceFees: ['Consolidate parcel shipping via Australia Post integration.'],
    faqs: [{ question: 'What is the eBay Australia per-order fee?', answer: 'A$0.30 per order.' }],
  },
  DE: {
    regionId: 'DE',
    slug: 'de',
    metaTitle: 'eBay Gebührenrechner Deutschland 2026 — Kostenlos & Genau | FeeVibe',
    metaDescription: 'Berechne deine exakten eBay.de Verkaufsgebühren und deinen Gewinn. 0% Gebühren für Privatverkäufer. Stand Sep 2026.',
    canonicalUrl: 'https://feevibe.com/de',
    h1: 'eBay Gebührenrechner Deutschland — Verkaufsprovision & Gewinn berechnen',
    subtitle: 'Offizieller Gebührenrechner für eBay.de Verkäufer in Deutschland.',
    introText: 'Berechne deine eBay Gebühren in Deutschland. Kostenlos für Privatverkäufer und exakt für gewerbliche Händler.',
    howFeesWork: {
      heading: 'Wie eBay Gebühren in Deutschland funktionieren',
      content: ['Privatverkäufer zahlen seit 2023 0% Verkaufsprovision. Gewerbliche Händler zahlen Standard- oder Shop-Tarife.'],
      bulletPoints: ['Privatverkäufer: 0% Verkaufsprovision.', 'Gewerbliche Händler: ~12,0% + 0,35 € (Bestellungen <= 10 €) bzw. 0,45 € (> 10 €) feste Bestellgebühr.'],
    },
    storeSavings: {
      heading: 'eBay Shop Tarife in Deutschland',
      description: 'Basis-, Top- und Premium-Shops bieten reduzierte Provisionssätze.',
      tiers: [{ name: 'Basis Shop', discountText: 'Vergünstigte Provision', bestFor: 'Gewerbliche Verkäufer' }],
    },
    topRatedInfo: {
      heading: 'Verkäufer mit Top-Bewertung (10% Rabatt)',
      description: '10% Rabatt auf die Verkaufsprovision für Verkäufer mit Top-Bewertung.',
      qualificationRules: ['Mindestens 100 Transaktionen und 1.000 € Umsatz.'],
    },
    workedExample: {
      title: 'Rechenbeispiel: 110 € Verkauf in Deutschland',
      scenarioText: '100 € Verkaufspreis + 10 € Versand = 110 € Gesamterlös. 50 € Einkaufskosten, 10 € Versandkosten.',
      card1: {
        title: 'Privatverkäufer Ergebnis',
        badge: '0% Gebühr Aktiv',
        badgeType: 'emerald',
        revenue: '110,00 €',
        costs: '60,00 €',
        fees: '0,00 €',
        netProfit: '50,00 €',
        margin: '45,5% Marge',
      },
      card2: {
        title: 'Gewerblicher Verkäufer',
        badge: 'Standard Gewerblich',
        badgeType: 'brand',
        revenue: '110,00 €',
        costs: '60,00 €',
        fees: '13,65 € (Provision 12,0% 13,20 € + Bestellgebühr 0,45 €)',
        netProfit: '36,35 €',
        margin: '33,0% Marge',
      },
      takeaway: 'Privatverkäufer behalten den vollen Gewinn von 50,00 €.',
    },
    tipsToReduceFees: ['Private Verkaufsoptionen nutzen.', 'Top-Bewertung halten für 10% Rabatt.'],
    faqs: [{ question: 'Zahlen Privatverkäufer auf eBay.de Gebühren?', answer: 'Nein, Privatverkäufer zahlen 0% Verkaufsprovision.' }],
  },
};
