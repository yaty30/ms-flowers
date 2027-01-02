/**
 * Applies optional dev-only availability scenario overrides to a catalog list.
 * In production builds (import.meta.env.DEV === false), returns products unchanged
 * so Shopify's authoritative `availableForSale` flags remain untouched.
 */
export function applyAvailabilityScenario(products, catalogScenario) {
  if (!import.meta.env.DEV || catalogScenario !== 'availability') {
    return products;
  }

  return products.map((product) => {
    if (product.handle === 'powder-mist') {
      return {
        ...product,
        availableForSale: false,
        availabilityStatus: 'sold_out',
        variants: product.variants.map((v) => ({
          ...v,
          availableForSale: false,
        })),
      };
    }

    if (product.handle === 'frost-and-eucalyptus') {
      return {
        ...product,
        availableForSale: false,
        availabilityStatus: 'temporarily_unavailable',
        variants: product.variants.map((v) => ({
          ...v,
          availableForSale: false,
        })),
      };
    }

    if (product.handle === 'water-lilies') {
      return {
        ...product,
        variants: product.variants.map((v) =>
          v.id.endsWith('-deluxe') ? { ...v, availableForSale: false } : v,
        ),
      };
    }

    return product;
  });
}

export function getProductAvailability(product) {
  if (!product) return 'available';
  if (product.availabilityStatus === 'temporarily_unavailable') {
    return 'temporarily_unavailable';
  }
  if (
    product.availableForSale === false ||
    (Array.isArray(product.variants) &&
      product.variants.length > 0 &&
      product.variants.every((v) => v.availableForSale === false))
  ) {
    return 'sold_out';
  }
  return 'available';
}
