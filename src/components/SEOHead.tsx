import React, { useEffect } from 'react';
import { RegionPageContent } from '../data/regionContent';

interface SEOHeadProps {
  content: RegionPageContent;
}

export const SEOHead: React.FC<SEOHeadProps> = ({ content }) => {
  useEffect(() => {
    const isBrowser = typeof window !== 'undefined';
    const hostname = isBrowser ? window.location.hostname : '';
    const isVercelPreview = hostname.includes('vercel.app') || hostname === 'localhost';

    const baseSiteUrl =
      import.meta.env.VITE_SITE_URL ||
      (isBrowser && !isVercelPreview ? window.location.origin : 'https://marginly-liard.vercel.app');

    const canonicalUrl = `${baseSiteUrl}/${content.slug}`;

    // 1. Update Title
    document.title = content.metaTitle;

    // 2. Update Meta Description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', content.metaDescription);

    // 3. Update Robots Meta Tag (Noindex on Vercel Preview/Dev)
    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    if (isVercelPreview || import.meta.env.VITE_NO_INDEX === 'true') {
      robotsMeta.setAttribute('content', 'noindex, nofollow');
    } else {
      robotsMeta.setAttribute('content', 'index, follow');
    }

    // 4. Update Canonical Link
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    // 5. Inject JSON-LD Structured Data Schema (WebApplication + FAQPage)
    const webAppSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: `FeeVibe eBay ${content.regionId} Fee Calculator`,
      url: canonicalUrl,
      description: content.metaDescription,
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
      mainEntity: content.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    };

    let schemaScript = document.getElementById('feevibe-jsonld');
    if (!schemaScript) {
      schemaScript = document.createElement('script');
      schemaScript.id = 'feevibe-jsonld';
      schemaScript.setAttribute('type', 'application/ld+json');
      document.head.appendChild(schemaScript);
    }
    schemaScript.textContent = JSON.stringify([webAppSchema, faqSchema]);
  }, [content]);

  return null;
};
