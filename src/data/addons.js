import { STORE_CONFIG } from '@/config/store';

const CURRENCY = STORE_CONFIG.defaultCurrency;

export const ADD_ONS = [
  {
    id: 'gid://shopify/Product/addon-fluted-vase',
    handle: 'fluted-glass-vase',
    key: 'flutedVase',
    title: 'Fluted Glass Vase',
    subtitle: 'Hand-blown clear ribbed cylinder (22 cm)',
    icon: 'vase',
    price: 140,
    variants: [
      {
        id: 'gid://shopify/ProductVariant/addon-fluted-vase-default',
        title: 'Add-on',
        availableForSale: true,
        price: { amount: '140', currencyCode: CURRENCY },
      },
    ],
  },
  {
    id: 'gid://shopify/Product/addon-wax-card',
    handle: 'wax-seal-card',
    key: 'waxCard',
    title: 'Wax-Seal Linen Card',
    subtitle: 'Cotton cardstock with hand-stamped botanical seal',
    icon: 'card',
    price: 48,
    variants: [
      {
        id: 'gid://shopify/ProductVariant/addon-wax-card-default',
        title: 'Add-on',
        availableForSale: true,
        price: { amount: '48', currencyCode: CURRENCY },
      },
    ],
  },
  {
    id: 'gid://shopify/Product/addon-botanical-candle',
    handle: 'botanical-soy-candle',
    key: 'soyCandle',
    title: 'White Tea & Fig Candle',
    subtitle: 'Small-batch 180 g botanical soy candle',
    icon: 'candle',
    price: 188,
    variants: [
      {
        id: 'gid://shopify/ProductVariant/addon-botanical-candle-default',
        title: 'Add-on',
        availableForSale: true,
        price: { amount: '188', currencyCode: CURRENCY },
      },
    ],
  },
];

export function localizeAddon(addon, t) {
  return {
    ...addon,
    title: t(`addons.${addon.key}.title`, addon.title),
    subtitle: t(`addons.${addon.key}.subtitle`, addon.subtitle),
    variants: addon.variants.map((v) => ({
      ...v,
      title: t('addonTag', 'Add-on'),
    })),
  };
}
