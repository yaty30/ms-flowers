import { useEffect } from 'react';
import { STORE_CONFIG } from '@/config/store';

function upsertMeta(selector, attrs) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => {
    if (v != null) el.setAttribute(k, v);
  });
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function toAbsoluteUrl(pathOrUrl) {
  if (!pathOrUrl) return '';
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const base = STORE_CONFIG.siteUrl.replace(/\/+$/, '');
  const clean = String(pathOrUrl).replace(/^\/+/, '');
  // Avoid duplicating repo subpath when BASE_URL is already prefixed
  const repoSegment = base.split('/').slice(3).join('/');
  if (repoSegment && clean.startsWith(`${repoSegment}/`)) {
    const origin = base.split('/').slice(0, 3).join('/');
    return `${origin}/${clean}`;
  }
  return `${base}/${clean}`;
}

export function usePageMeta({ title, description, image, pathname = '/' }) {
  useEffect(() => {
    if (title) document.title = title;

    const canonical = toAbsoluteUrl(pathname === '/' ? '' : pathname);
    const absoluteImage = toAbsoluteUrl(
      image || 'images/bouquets/blush-and-sky/front.jpg',
    );

    if (description) {
      upsertMeta('meta[name="description"]', {
        name: 'description',
        content: description,
      });
      upsertMeta('meta[property="og:description"]', {
        property: 'og:description',
        content: description,
      });
    }

    if (title) {
      upsertMeta('meta[property="og:title"]', {
        property: 'og:title',
        content: title,
      });
    }

    upsertMeta('meta[property="og:url"]', {
      property: 'og:url',
      content: canonical,
    });
    upsertMeta('meta[property="og:image"]', {
      property: 'og:image',
      content: absoluteImage,
    });
    upsertCanonical(canonical);
  }, [title, description, image, pathname]);
}
