import i18n from '@/i18n';
import { STORE_CONFIG } from '@/config/store';
import { getMockProducts } from './mockAdapter';
import {
  isShopifyConfigured,
  fetchShopifyProducts,
  createShopifyCheckout,
} from './shopifyClient';

export { isShopifyConfigured, createShopifyCheckout };

export function getInitialProducts() {
  return isShopifyConfigured ? [] : getMockProducts();
}

export async function getProducts() {
  if (isShopifyConfigured) {
    return fetchShopifyProducts();
  }
  return getMockProducts();
}

export function formatMoney(money, fallbackCurrency = STORE_CONFIG.defaultCurrency) {
  const amount = Number(money?.amount ?? money ?? 0);
  const currency = money?.currencyCode || fallbackCurrency;
  const locale = i18n.language === 'en' ? 'en-US' : i18n.language;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    currencyDisplay: 'symbol',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}
