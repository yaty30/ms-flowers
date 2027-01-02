import { BOUQUETS } from '@/data/bouquets';
import { STORE_CONFIG } from '@/config/store';
import { assetUrl } from '@/lib/utils';

/**
 * Normalizes local studio bouquets into Shopify Storefront API-shaped Product models.
 * When Shopify is connected later, the UI consumes the exact same shape without changes.
 */
export function getMockProducts() {
  const currencyCode = STORE_CONFIG.defaultCurrency;
  return BOUQUETS.map((b, idx) => {
    const images = Object.entries(b.images).map(([angle, url]) => ({
      id: `gid://shopify/MediaImage/${idx + 1}-${angle}`,
      angle,
      url: assetUrl(url),
      altText: `${b.name} — ${angle} view`,
    }));

    const isSingleSize = Boolean(b.singleSize || !b.deluxePrice);
    const variants = isSingleSize
      ? [
          {
            id: `gid://shopify/ProductVariant/${b.id}-default`,
            title: 'Standard',
            subtitle: 'As pictured',
            availableForSale: true,
            price: { amount: String(b.price), currencyCode },
            selectedOptions: [{ name: 'Size', value: 'Standard' }],
          },
        ]
      : [
          {
            id: `gid://shopify/ProductVariant/${b.id}-standard`,
            title: 'Standard',
            subtitle: 'As pictured',
            availableForSale: true,
            price: { amount: String(b.price), currencyCode },
            selectedOptions: [{ name: 'Size', value: 'Standard' }],
          },
          {
            id: `gid://shopify/ProductVariant/${b.id}-deluxe`,
            title: 'Deluxe',
            subtitle: '+35% fuller stems',
            availableForSale: true,
            price: { amount: String(b.deluxePrice), currencyCode },
            selectedOptions: [{ name: 'Size', value: 'Deluxe' }],
          },
        ];

    return {
      id: `gid://shopify/Product/${b.id}`,
      handle: b.id,
      title: b.name,
      subtitle: b.subtitle,
      description: b.description,
      availableForSale: true,
      collection: b.collection || 'the-bouquets',
      category: b.category,
      occasionIds: b.occasionIds || [],
      tags: b.tags,
      featuredImage: images[0],
      images,
      variants,
      paletteOptions: b.paletteOptions || null,
      priceRange: {
        minVariantPrice: { amount: String(b.price), currencyCode },
        maxVariantPrice: {
          amount: String(isSingleSize ? b.price : b.deluxePrice),
          currencyCode,
        },
      },
      metafields: {
        badge: b.badge,
        palette: b.palette,
        dimensions: b.dimensions,
        wrapping: b.wrapping,
        stems: b.stems,
        meaning: b.meaning,
        occasions: b.occasions,
      },
    };
  });
}

// Match local arrangements by handle and leave external catalog data intact.
export function localizeProduct(product, t) {
  if (!BOUQUETS.some(item => item.id === product.handle) ||
      product.id !== 'gid://shopify/Product/' + product.handle) return product;
  const copy = t('products.' + product.handle, { returnObjects: true, defaultValue: '' });
  if (!copy) return product;
  const { title, subtitle, description, badge, wrapping, stems, meaning, occasions, palettes } = copy;
  const localizedPalettes = product.paletteOptions
    ? product.paletteOptions.map((opt) => ({
        ...opt,
        label: palettes?.[opt.id]?.label || opt.label,
        note: palettes?.[opt.id]?.note || opt.note,
      }))
    : null;
  const images = product.images.map((image) => {
    const matchedPalette = localizedPalettes?.find(
      (opt) => opt.imageAngle === image.angle,
    );
    return {
      ...image,
      label: matchedPalette?.label,
      altText:
        title +
        ' · ' +
        (matchedPalette ? matchedPalette.label : t(image.angle + 'View')),
    };
  });
  return {
    ...product, title, subtitle, description, images, featuredImage: images[0],
    paletteOptions: localizedPalettes,
    variants: product.variants.map(variant => ({
      ...variant,
      title: t(variant.title === 'Standard' ? 'standard' : 'deluxe'),
      subtitle: t(variant.title === 'Standard' ? 'pictured' : 'fuller'),
    })),
    metafields: {
      ...product.metafields,
      badge,
      wrapping,
      stems,
      meaning: meaning || product.metafields.meaning,
      occasions: occasions || product.metafields.occasions,
      dimensions: product.metafields.dimensions.replace(/(\d+) cm W × (\d+) cm H/,
        (_, width, height) => t('dimensions', { width, height })),
    },
  };
}
