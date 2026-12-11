import { useEffect } from 'react';
import { SITE } from '../lib/site.js';

function upsertMeta(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

/**
 * Keep the document head in sync with the current route. The SPA ships a
 * complete default head; this adds per-page title, description, canonical
 * and social tags.
 */
export function usePageMeta({ title, description = SITE.description, path = '/', noindex = false }) {
  useEffect(() => {
    const fullTitle = title ? `${title} — Fleet Tracker` : 'Fleet Tracker — Live fleet visibility';
    document.title = fullTitle;

    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', `${SITE.url}${path}`);
    upsertMeta('property', 'og:image', `${SITE.url}/og.png`);
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', `${SITE.url}/og.png`);
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `${SITE.url}${path}`);
  }, [title, description, path, noindex]);
}
