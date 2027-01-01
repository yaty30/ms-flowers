import i18n from '@/i18n';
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

export function formatMoney(money) {
  const amount = Number(money?.amount ?? money ?? 0);
  const currency = money?.currencyCode || 'USD';
  return new Intl.NumberFormat(i18n.language === 'en' ? 'en-US' : i18n.language, {
    style: 'currency',
    currency,
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}
