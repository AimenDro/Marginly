import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');
const publicDir = path.resolve(rootDir, 'public');

if (!fs.existsSync(distDir)) {
  console.error('dist directory does not exist. Run vite build first.');
  process.exit(1);
}

const baseIndexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
const todayDate = new Date().toISOString().split('T')[0];

// Dynamic Base URL Configuration
const BASE_SITE_URL = (
  process.env.SITE_URL ||
  process.env.VITE_SITE_URL ||
  'https://marginly-liard.vercel.app'
).replace(/\/$/, '');

// Environment-conditional indexing: default to noindex for preview deployments
const IS_FINAL_PRODUCTION =
  process.env.IS_PRODUCTION === 'true' ||
  (BASE_SITE_URL.includes('feevibe.com') || BASE_SITE_URL.includes('marginly.com'));

const robotsMetaTag = IS_FINAL_PRODUCTION
  ? '<meta name="robots" content="index, follow" />'
  : '<meta name="robots" content="noindex, nofollow" />';

const routes = [
  {
    path: '',
    isHomepage: true,
    title: 'FeeVibe — Accurate 2026 eBay Fee & Profit Calculator (5 Marketplaces)',
    description: 'Calculate exact eBay selling fees, store discounts, Promoted ad rates, net profit, margin, ROI, and break-even price across US, UK, Canada, Australia, and Germany. Free & updated Sep 2026.',
    canonical: `${BASE_SITE_URL}/`,
    priority: '1.0',
    changefreq: 'daily',
    h1: 'FeeVibe — Accurate eBay Fee & Profit Calculator (2026)',
    contentSummary: `
      <div style="display:none;" aria-hidden="true" id="prerendered-content">
        <h1>FeeVibe — Accurate eBay Fee & Profit Calculator (2026)</h1>
        <p>Calculate your exact eBay selling fees and take-home profits across 5 major marketplaces: United States (13.6%), United Kingdom (0% private / 12.8% business), Canada (13.6%), Australia (13.4% / 0% under AU$25k), and Germany (0% private / 12.0% business).</p>
        <h2>Select Your eBay Marketplace:</h2>
        <ul>
          <li><a href="/us">eBay US Fee Calculator (USD $)</a></li>
          <li><a href="/uk">eBay UK Fee Calculator (GBP £)</a></li>
          <li><a href="/ca">eBay Canada Fee Calculator (CAD C$)</a></li>
          <li><a href="/au">eBay Australia Fee Calculator (AUD A$)</a></li>
          <li><a href="/de">eBay Germany Fee Calculator (EUR €)</a></li>
        </ul>
      </div>
    `,
  },
  {
    path: 'uk',
    region: 'UK',
    title: 'eBay Fee Calculator UK 2026 — Free & Accurate | FeeVibe',
    description: 'Calculate your exact eBay UK selling fees and net profit instantly. Covers 0% private seller fees, business Final Value Fees, Shop discounts, and 0.42% regulatory operating fees. Updated Sep 2026.',
    canonical: `${BASE_SITE_URL}/uk`,
    priority: '0.9',
    changefreq: 'weekly',
    h1: 'eBay UK Fee Calculator — Calculate Final Value Fees & Seller Profit',
    faqs: [
      {
        q: 'Do UK private sellers really pay 0% selling fees on eBay?',
        a: 'Yes. Under eBay UK’s updated fee policy, private individuals selling non-commercial personal items pay 0% Final Value Fees and no insertion fees across standard consumer categories.'
      },
      {
        q: 'What is the 0.42% UK Regulatory Operating Fee?',
        a: 'The 0.42% Regulatory Operating Fee is assessed on UK commercial/business sales to cover digital services compliance and regulatory expenses.'
      },
      {
        q: 'How does the £0.30 vs £0.40 fixed per-order fee work in the UK?',
        a: 'For business transactions, orders up to £10.00 are charged £0.30, while orders over £10.00 are charged £0.40.'
      }
    ],
    contentSummary: `
      <div style="display:none;" aria-hidden="true" id="prerendered-content">
        <h1>eBay UK Fee Calculator — Calculate Final Value Fees & Seller Profit (2026)</h1>
        <p>Calculate your exact eBay UK selling fees and net profit instantly. Covers 0% private seller fees, business Final Value Fees (12.8% standard), Shop subscription discounts, tiered £0.30/£0.40 per-order processing fees, and the 0.42% UK Regulatory Operating Fee.</p>
        <h2>How eBay UK Fees Work in 2026</h2>
        <ul>
          <li>Private Sellers: 0% Final Value Fees across standard categories.</li>
          <li>Business Sellers: 12.8% standard FVF + £0.30/£0.40 order fee + 0.42% Regulatory fee.</li>
          <li>Top Rated UK Sellers: 10% discount on Final Value Fee percentage.</li>
          <li>eBay Shop Subscriptions: Basic, Featured, and Anchor shops provide flat ~0.9pp FVF savings.</li>
        </ul>
      </div>
    `
  },
  {
    path: 'us',
    region: 'US',
    title: 'eBay Fee Calculator US 2026 — Free & Accurate | FeeVibe',
    description: 'Calculate your exact eBay US selling fees and net profit instantly. Covers 13.6% standard FVF, Store subscriptions, Top Rated 10% discount, and Promoted Listings. Updated Sep 2026.',
    canonical: `${BASE_SITE_URL}/us`,
    priority: '0.9',
    changefreq: 'weekly',
    h1: 'eBay US Fee Calculator — Calculate Final Value Fees & Seller Profit',
    faqs: [
      {
        q: 'What is the standard eBay US selling fee in 2026?',
        a: 'The standard Final Value Fee for most general categories is 13.6% plus $0.30 (orders <= $10) or $0.40 (orders > $10).'
      },
      {
        q: 'How does the tiered $0.30 vs $0.40 fixed per-order fee work in the US?',
        a: 'eBay charges $0.30 for orders with a total value (item price + shipping charged) of $10.00 or less, and $0.40 for orders exceeding $10.00.'
      }
    ],
    contentSummary: `
      <div style="display:none;" aria-hidden="true" id="prerendered-content">
        <h1>eBay US Fee Calculator — Calculate Final Value Fees & Seller Profit (2026)</h1>
        <p>Official 2026 fee calculator for eBay.com US sellers. Compute variable Final Value Fees (13.6% general rate), store tier savings (0.9pp discount), Top Rated 10% discount, and break-even targets.</p>
      </div>
    `
  },
  {
    path: 'ca',
    region: 'CA',
    title: 'eBay Fee Calculator Canada 2026 — Free & Accurate | FeeVibe',
    description: 'Calculate your exact eBay Canada selling fees and net profit in CAD. Covers 13.6% standard FVF and C$0.30/C$0.40 order fee. Up to date for 2026.',
    canonical: `${BASE_SITE_URL}/ca`,
    priority: '0.8',
    changefreq: 'weekly',
    h1: 'eBay Canada Fee Calculator — Calculate Final Value Fees & Seller Profit',
    faqs: [
      {
        q: 'What are eBay Canada standard fees?',
        a: '13.6% standard general rate + C$0.30 (orders <= C$10) or C$0.40 (orders > C$10) tiered order fee in Canadian Dollars.'
      }
    ],
    contentSummary: `
      <div style="display:none;" aria-hidden="true" id="prerendered-content">
        <h1>eBay Canada Fee Calculator — Calculate Final Value Fees & Seller Profit</h1>
        <p>Official 2026 fee calculator for eBay.ca sellers in Canadian Dollars (CAD). Compute 13.6% standard category rate, store discounts, and net profits.</p>
      </div>
    `
  },
  {
    path: 'au',
    region: 'AU',
    title: 'eBay Fee Calculator Australia 2026 — Free & Accurate | FeeVibe',
    description: 'Calculate your exact eBay Australia selling fees and net profit in AUD. Up to date for 2026.',
    canonical: `${BASE_SITE_URL}/au`,
    priority: '0.8',
    changefreq: 'weekly',
    h1: 'eBay Australia Fee Calculator — Calculate Final Value Fees & Seller Profit',
    faqs: [
      {
        q: 'What is the eBay Australia per-order fee?',
        a: 'A$0.30 per order.'
      }
    ],
    contentSummary: `
      <div style="display:none;" aria-hidden="true" id="prerendered-content">
        <h1>eBay Australia Fee Calculator — Calculate Final Value Fees & Seller Profit</h1>
        <p>Official 2026 fee calculator for eBay.com.au Australian sellers.</p>
      </div>
    `
  },
  {
    path: 'de',
    region: 'DE',
    title: 'eBay Gebührenrechner Deutschland 2026 — Kostenlos & Genau | FeeVibe',
    description: 'Berechne deine exakten eBay.de Verkaufsgebühren und deinen Gewinn. 0% Gebühren für Privatverkäufer, 12.0% und 0,35 € / 0,45 € für gewerbliche Händler. Stand Sep 2026.',
    canonical: `${BASE_SITE_URL}/de`,
    priority: '0.8',
    changefreq: 'weekly',
    h1: 'eBay Gebührenrechner Deutschland — Verkaufsprovision & Gewinn berechnen',
    faqs: [
      {
        q: 'Zahlen Privatverkäufer auf eBay.de Gebühren?',
        a: 'Nein, Privatverkäufer zahlen 0% Verkaufsprovision seit 2023.'
      },
      {
        q: 'Wie hoch ist die feste Bestellgebühr in Deutschland?',
        a: 'Gewerbliche Verkäufer zahlen 0,35 € für Bestellungen bis 10 € und 0,45 € für Bestellungen über 10 €.'
      }
    ],
    contentSummary: `
      <div style="display:none;" aria-hidden="true" id="prerendered-content">
        <h1>eBay Gebührenrechner Deutschland — Verkaufsprovision & Gewinn berechnen</h1>
        <p>Offizieller Gebührenrechner für eBay.de Verkäufer in Deutschland.</p>
      </div>
    `
  },
];

// 1. Generate Static HTML Pages
routes.forEach((route) => {
  const targetDir = route.path ? path.join(distDir, route.path) : distDir;
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  let html = baseIndexHtml;
  html = html.replace(/<title>.*?<\/title>/, `<title>${route.title}</title>`);
  html = html.replace(/<meta name="description" content=".*?" \/>/, `<meta name="description" content="${route.description}" />`);

  // Add robots tag & canonical tag
  html = html.replace('</head>', `  ${robotsMetaTag}\n  <link rel="canonical" href="${route.canonical}" />\n  </head>`);

  let schemas = [];

  if (route.isHomepage) {
    const websiteSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'FeeVibe',
      url: route.canonical,
      description: route.description,
    };
    const orgSchema = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'FeeVibe',
      url: route.canonical,
      logo: `${BASE_SITE_URL}/assets/logo.svg`,
    };
    schemas = [websiteSchema, orgSchema];
  } else {
    const webAppSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: `FeeVibe eBay ${route.region} Fee Calculator`,
      url: route.canonical,
      description: route.description,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Any',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    };

    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: (route.faqs || []).map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.a,
        },
      })),
    };

    schemas = [webAppSchema, faqSchema];
  }

  html = html.replace('</head>', `  <script type="application/ld+json">\n${JSON.stringify(schemas, null, 2)}\n  </script>\n  </head>`);

  // Inject fallback HTML in body for non-JS crawlers
  html = html.replace('<div id="root"></div>', `<div id="root">${route.contentSummary}</div>`);

  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf-8');
  console.log(`Pre-rendered: ${route.path ? route.path + '/' : ''}index.html (Canonical: ${route.canonical})`);
});

// 2. Generate sitemap.xml
let sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
sitemapXml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

routes.forEach((route) => {
  sitemapXml += `  <url>\n`;
  sitemapXml += `    <loc>${route.canonical}</loc>\n`;
  sitemapXml += `    <lastmod>${todayDate}</lastmod>\n`;
  sitemapXml += `    <changefreq>${route.changefreq}</changefreq>\n`;
  sitemapXml += `    <priority>${route.priority}</priority>\n`;
  sitemapXml += `  </url>\n`;
});

sitemapXml += `</urlset>\n`;

fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');
if (fs.existsSync(publicDir)) {
  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf-8');
}
console.log('Generated sitemap.xml in dist/ and public/');

// 3. Generate robots.txt
const robotsTxt = IS_FINAL_PRODUCTION
  ? `User-agent: *\nAllow: /\n\nSitemap: ${BASE_SITE_URL}/sitemap.xml\n`
  : `User-agent: *\nDisallow: /\n\n# Preview/staging deployment — noindex\n`;

fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf-8');
if (fs.existsSync(publicDir)) {
  fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf-8');
}
console.log(`Generated robots.txt in dist/ and public/ (Disallow: ${!IS_FINAL_PRODUCTION})`);

console.log('Static pre-rendering and Technical SEO complete!');
