import i18n from '@/i18n';
import { BOUQUETS, COLLECTIONS, CATEGORIES, OCCASIONS } from '@/data/bouquets';

const RAW_BY_HANDLE = new Map(BOUQUETS.map((b) => [b.id, b]));
const COLLECTION_BY_ID = new Map(COLLECTIONS.map((c) => [c.id, c]));
const CATEGORY_BY_ID = new Map(CATEGORIES.map((c) => [c.id, c]));
const OCCASION_BY_ID = new Map(OCCASIONS.map((o) => [o.id, o]));

function normalize(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKC')
    .trim();
}

function collectLocaleFields(handle, occasionIds, categoryId) {
  const resources = i18n.options?.resources || {};
  const primary = [];
  const secondary = [];

  for (const lang of Object.keys(resources)) {
    const tr = resources[lang]?.translation;
    if (!tr) continue;

    const localized = tr.products?.[handle];
    if (localized) {
      primary.push(localized.title, localized.subtitle, localized.badge);
      secondary.push(
        localized.description,
        localized.wrapping,
        localized.meaning,
        ...(localized.stems || []),
        ...(localized.occasions || []),
      );
    }

    if (categoryId && tr[categoryId]) {
      secondary.push(tr[categoryId]);
    }

    if (Array.isArray(occasionIds)) {
      for (const oid of occasionIds) {
        if (tr.occasions?.[oid]) {
          secondary.push(tr.occasions[oid]);
        }
      }
    }
  }

  return { primary, secondary };
}

function buildSearchFields(product) {
  const raw = RAW_BY_HANDLE.get(product.handle);
  const collection = COLLECTION_BY_ID.get(product.collection || 'the-bouquets');
  const category = CATEGORY_BY_ID.get(product.category);
  const occasionIds = product.occasionIds || raw?.occasionIds || [];

  const { primary: localePrimary, secondary: localeSecondary } =
    collectLocaleFields(product.handle, occasionIds, product.category);

  const primaryParts = [
    product.title,
    product.subtitle,
    product.metafields?.badge,
    raw?.name,
    raw?.subtitle,
    collection?.label,
    ...localePrimary,
  ];

  const secondaryParts = [
    product.description,
    product.metafields?.wrapping,
    product.metafields?.meaning,
    ...(product.metafields?.stems || []),
    ...(product.metafields?.occasions || []),
    ...(product.tags || []),
    raw?.description,
    raw?.wrapping,
    raw?.meaning,
    ...(raw?.stems || []),
    ...(raw?.occasions || []),
    ...(raw?.tags || []),
    collection?.description,
    category?.label,
    ...occasionIds.map((oid) => OCCASION_BY_ID.get(oid)?.label),
    ...localeSecondary,
  ];

  return {
    primary: normalize(primaryParts.filter(Boolean).join(' ')),
    secondary: normalize(secondaryParts.filter(Boolean).join(' ')),
  };
}

/**
 * Matches and ranks products against a user query across all supported languages
 * (English, Traditional Chinese, Simplified Chinese), including titles, artists,
 * stems, occasions, wrapping styles, and collections.
 */
export function searchProducts(products, rawQuery) {
  const normalizedQuery = normalize(rawQuery);
  if (!normalizedQuery) return products;

  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return products;

  const scored = [];

  for (const product of products) {
    const { primary, secondary } = buildSearchFields(product);
    const combined = `${primary} ${secondary}`;

    const allMatch = tokens.every((token) => combined.includes(token));
    if (!allMatch) continue;

    let score = 0;
    if (primary.includes(normalizedQuery)) score += 100;
    for (const token of tokens) {
      if (primary.includes(token)) score += 20;
      else if (secondary.includes(token)) score += 5;
    }

    scored.push({ product, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map((entry) => entry.product);
}
