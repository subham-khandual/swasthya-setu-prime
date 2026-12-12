import { useEffect } from 'react';

function upsertMeta(attrName, attrValue, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url) {
  if (!url) return;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

/**
 * Updates per-route document title, meta description, OpenGraph, Twitter, canonical, and JSON-LD schema.
 */
export function usePageSeo({ title, description, path, schema }) {
  const schemaJson = schema ? JSON.stringify(schema) : '';

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;

    if (title) {
      document.title = title;
      upsertMeta('property', 'og:title', title);
      upsertMeta('name', 'twitter:title', title);
    }

    if (description) {
      upsertMeta('name', 'description', description);
      upsertMeta('property', 'og:description', description);
      upsertMeta('name', 'twitter:description', description);
    }

    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const pathname = path || (typeof window !== 'undefined' ? window.location.pathname : '/');
    if (origin) {
      const canonicalUrl = `${origin}${pathname}`;
      upsertCanonical(canonicalUrl);
      upsertMeta('property', 'og:url', canonicalUrl);
    }

    const existingScript = document.head.querySelector('script[data-page-seo="true"]');
    if (existingScript) existingScript.remove();

    if (schemaJson) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-page-seo', 'true');
      script.textContent = schemaJson;
      document.head.appendChild(script);
    }

    return () => {
      const s = document.head.querySelector('script[data-page-seo="true"]');
      if (s) s.remove();
    };
  }, [title, description, path, schemaJson]);
}
