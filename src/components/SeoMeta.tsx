import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { TOOL_ROUTES, PLATFORM_ROUTES, SEMANTIC_ROUTES } from '@/lib/seoRoutes';

const ROUTE_META: Record<string, { title: string; description: string }> = Object.fromEntries(
  [...TOOL_ROUTES, ...PLATFORM_ROUTES, ...SEMANTIC_ROUTES].map((r) => [r.path, { title: r.title, description: r.description }])
);

const META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'iLoveMyProfit — Free Profit Calculator, Break-Even & Payment Recovery Toolkit',
    description:
      'Free 3-in-1 business toolkit: calculate true profit after platform fees, find your break-even point & daily sales goals, and generate overdue invoice payment reminders. No signup.',
  },
  '/guides': {
    title: 'Business Profit Guides — Margins, Fees & Getting Paid | iLoveMyProfit',
    description:
      'Practical guides on e-commerce profit margins, hidden marketplace and COD fees, break-even planning, and recovering overdue invoices from late-paying clients.',
  },
  '/about': {
    title: 'About Us — Why We Built iLoveMyProfit',
    description:
      'Learn why iLoveMyProfit was created: a free, no-signup toolkit that helps sellers, freelancers and small businesses see their true profit and get paid faster.',
  },
  '/contact': {
    title: 'Contact Us — Get in Touch | iLoveMyProfit',
    description:
      'Questions, feedback or partnership inquiries? Contact the iLoveMyProfit team at contact@ilovemyprofit.com or use our quick contact form.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy — Data, Cookies & Local Storage | iLoveMyProfit',
    description:
      'How iLoveMyProfit handles your data: browser local storage, cookies, analytics and third-party ad networks. Your calculations never leave your device.',
  },
  '/terms': {
    title: 'Terms of Service — Financial Estimation Disclaimers | iLoveMyProfit',
    description:
      'Terms of service for iLoveMyProfit, including important financial estimation disclaimers for profit, break-even and payment reminder calculations.',
  },
  '/disclosure': {
    title: 'Affiliate Disclosure — FTC Transparency | iLoveMyProfit',
    description:
      'iLoveMyProfit affiliate and sponsorship disclosure: how we earn commissions from partner offers and how that keeps our tools free for everyone.',
  },
};

export function SeoMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '') || '/';
    const meta = META[normalizedPath] ?? ROUTE_META[normalizedPath] ?? META['/'];
    const pageUrl = `https://ilovemyprofit.com${normalizedPath}`;
    const imageUrl = 'https://ilovemyprofit.com/og-image.png';
    document.title = meta.title;

    const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
      const elements = Array.from(document.head.querySelectorAll(`meta[${attr}="${key}"]`));
      let el = elements[0];
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      elements.slice(1).forEach((duplicate) => duplicate.remove());
      el.setAttribute('content', content);
    };

    setMeta('name', 'description', meta.description);
    setMeta('property', 'og:site_name', 'iLoveMyProfit');
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:title', meta.title);
    setMeta('property', 'og:description', meta.description);
    setMeta('property', 'og:url', pageUrl);
    setMeta('property', 'og:image', imageUrl);
    setMeta('property', 'og:image:width', '1200');
    setMeta('property', 'og:image:height', '630');
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', meta.title);
    setMeta('name', 'twitter:description', meta.description);
    setMeta('name', 'twitter:image', imageUrl);

    const canonicalElements = Array.from(document.head.querySelectorAll('link[rel="canonical"]')) as HTMLLinkElement[];
    let canonical = canonicalElements[0];
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonicalElements.slice(1).forEach((duplicate) => duplicate.remove());
    canonical.href = pageUrl;
  }, [pathname]);

  return null;
}
