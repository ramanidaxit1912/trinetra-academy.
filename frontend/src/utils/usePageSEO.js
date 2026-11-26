import { useEffect } from 'react';

const SITE_URL = 'https://www.trinetraonline.in';
const DEFAULT_TITLE = 'Trinetra Online Academy | TET-1, TET-2 & TAT ઓનલાઇન મોક ટેસ્ટ પોર્ટલ';
const DEFAULT_DESCRIPTION =
  'Trinetra Online Academy - ગુજરાતનું નં. 1 ઓનલાઇન મોક ટેસ્ટ પોર્ટલ. TET-1, TET-2 અને TAT માટે GCERT/NCERT આધારિત ચેપ્ટર-વાઇઝ MCQ ટેસ્ટ સિરીઝ, લાઈવ રેન્કિંગ અને પ્રગતિ રિપોર્ટ કાર્ડ.';

function upsertMeta(attrName, attrValue, content) {
  if (!content) return;
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

/**
 * Updates document title, meta description, canonical URL, Open Graph,
 * Twitter Card, and robots directives per route for React SPA SEO.
 */
export function usePageSEO({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  keywords = '',
  canonicalPath = '/',
  noIndex = false,
} = {}) {
  useEffect(() => {
    const normalizedPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
    const fullUrl = `${SITE_URL}${normalizedPath === '/' ? '/' : normalizedPath}`;

    document.title = title;
    upsertMeta('name', 'title', title);
    upsertMeta('name', 'description', description);
    if (keywords) {
      upsertMeta('name', 'keywords', keywords);
    }
    upsertMeta(
      'name',
      'robots',
      noIndex
        ? 'noindex, nofollow'
        : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'
    );
    upsertCanonical(fullUrl);

    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', fullUrl);

    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:url', fullUrl);
  }, [title, description, keywords, canonicalPath, noIndex]);
}
