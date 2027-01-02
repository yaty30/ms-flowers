import { STORE_CONFIG } from '@/config/store';

const CURRENCY = STORE_CONFIG.defaultCurrency;

/**
 * Add-on gift catalogue structured for seamless Shopify Storefront API parity.
 * Each item mirrors Shopify Product fields (id, handle, title, description,
 * featuredImage, images, availableForSale, variants, metafields) while supporting
 * client-side localization via `localizeAddon(addon, t)`.
 */
export const ADD_ONS = [
  {
    id: 'gid://shopify/Product/addon-fluted-vase',
    handle: 'fluted-glass-vase',
    key: 'flutedVase',
    title: 'Fluted Glass Vase',
    subtitle: 'Hand-blown clear ribbed cylinder (22 cm)',
    description:
      'A slender hand-blown borosilicate glass cylinder defined by fine vertical fluting that catches soft daylight and frames seasonal stems with quiet architectural clarity.',
    icon: 'vase',
    price: 140,
    availableForSale: true,
    featuredImage: {
      url: '/images/addons/fluted-glass-vase/main.jpg',
      altText: 'Hand-blown clear fluted glass cylinder vase on warm ivory backdrop',
    },
    images: [
      {
        id: 'fluted-vase-main',
        url: '/images/addons/fluted-glass-vase/main.jpg',
        altText: 'Hand-blown clear fluted glass cylinder vase on warm ivory backdrop',
      },
      {
        id: 'fluted-vase-detail',
        url: '/images/addons/fluted-glass-vase/detail.jpg',
        altText: 'Close-up of the ribbed glass rim and fluted vertical texture',
      },
      {
        id: 'fluted-vase-styled',
        url: '/images/addons/fluted-glass-vase/styled.jpg',
        altText: 'Fluted glass vase styled with fresh eucalyptus and white seasonal stems',
      },
    ],
    specifications: [
      { key: 'material', label: 'Material', value: 'Hand-blown clear borosilicate glass' },
      { key: 'dimensions', label: 'Dimensions', value: 'Ø 10 cm × 22 cm H' },
      { key: 'fit', label: 'Bouquet Fit', value: 'Ideal for Standard & Deluxe bouquets' },
      { key: 'care', label: 'Care', value: 'Hand wash gently with warm soapy water' },
    ],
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
    description:
      'An heirloom keepsake greeting card crafted from heavyweight deckle-edge cotton cardstock, paired with a textured blush-linen envelope closed with a hand-stamped botanical wax seal.',
    icon: 'card',
    price: 48,
    availableForSale: true,
    featuredImage: {
      url: '/images/addons/wax-seal-card/main.jpg',
      altText: 'Textured cotton envelope closed with a hand-stamped botanical wax seal',
    },
    images: [
      {
        id: 'wax-card-main',
        url: '/images/addons/wax-seal-card/main.jpg',
        altText: 'Textured cotton envelope closed with a hand-stamped botanical wax seal',
      },
      {
        id: 'wax-card-detail',
        url: '/images/addons/wax-seal-card/detail.jpg',
        altText: 'Blind-debossed MS Flowers cotton greeting card and olive wax seal detail',
      },
    ],
    specifications: [
      { key: 'material', label: 'Material', value: '350 gsm cotton rag cardstock & natural sealing wax' },
      { key: 'dimensions', label: 'Dimensions', value: '10.5 cm × 14.8 cm (A6 folded)' },
      { key: 'finish', label: 'Finish', value: 'Blind botanical debossing & hand-stamped wax seal' },
      { key: 'includes', label: 'Includes', value: 'Matching textured envelope & message printing' },
    ],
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
    description:
      'Hand-poured in small batches into a frosted glass vessel, blending sun-warmed black fig, crushed green leaves, and delicate white tea—presented in a ribbon-tied MS Flowers gift box.',
    icon: 'candle',
    price: 188,
    availableForSale: true,
    featuredImage: {
      url: '/images/addons/botanical-soy-candle/main.jpg',
      altText: 'MS Flowers Figue Noire frosted glass soy wax candle with ribbon gift box',
    },
    images: [
      {
        id: 'soy-candle-main',
        url: '/images/addons/botanical-soy-candle/main.jpg',
        altText: 'MS Flowers Figue Noire frosted glass soy wax candle with ribbon gift box',
      },
    ],
    specifications: [
      { key: 'notes', label: 'Scent Notes', value: 'Black fig, crisp white tea & soft cedarwood' },
      { key: 'material', label: 'Wax & Vessel', value: '100% natural soy wax, cotton wick, frosted glass' },
      { key: 'weight', label: 'Net Weight', value: '180 g (approx. 38–42 hours burn time)' },
      { key: 'packaging', label: 'Packaging', value: 'Signature ribbon-tied studio gift box' },
    ],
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
  const baseKey = `addons.${addon.key}`;
  return {
    ...addon,
    title: t(`${baseKey}.title`, addon.title),
    subtitle: t(`${baseKey}.subtitle`, addon.subtitle),
    description: t(`${baseKey}.description`, addon.description),
    specifications: (addon.specifications || []).map((spec) => ({
      ...spec,
      label: t(`addons.specLabels.${spec.key}`, spec.label),
      value: t(`${baseKey}.specs.${spec.key}`, spec.value),
    })),
    variants: addon.variants.map((v) => ({
      ...v,
      title: t('addonTag', 'Add-on'),
    })),
  };
}
