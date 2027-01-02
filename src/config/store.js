/**
 * Central storefront configuration.
 * Live Shopify products preserve the currencyCode returned by the Storefront API;
 * DEFAULT_CURRENCY applies to local studio data and empty-cart fallbacks.
 */
export const STORE_CONFIG = {
  defaultCurrency: import.meta.env.VITE_DEFAULT_CURRENCY?.trim() || 'HKD',
  freeDeliveryThreshold: Number(
    import.meta.env.VITE_FREE_DELIVERY_THRESHOLD || 1200,
  ),
  siteUrl:
    import.meta.env.VITE_SITE_URL?.trim() ||
    'https://yaty30.github.io/ms-flowers',
  newsletterEndpoint: import.meta.env.VITE_NEWSLETTER_ENDPOINT?.trim() || '',
};

export const isNewsletterBackendConfigured = Boolean(
  STORE_CONFIG.newsletterEndpoint,
);
