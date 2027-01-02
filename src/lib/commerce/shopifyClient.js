/**
 * Headless Shopify Storefront API (GraphQL) client.
 * Configure VITE_SHOPIFY_STORE_DOMAIN and VITE_SHOPIFY_STOREFRONT_TOKEN in .env.local
 * to switch from local studio preview data to your live Shopify store.
 */

const DOMAIN = import.meta.env.VITE_SHOPIFY_STORE_DOMAIN;
const TOKEN = import.meta.env.VITE_SHOPIFY_STOREFRONT_TOKEN;
const API_VERSION = import.meta.env.VITE_SHOPIFY_API_VERSION || '2025-01';

export const isShopifyConfigured = Boolean(
  DOMAIN && TOKEN && !DOMAIN.includes('your-store'),
);

export async function shopifyFetch(query, variables = {}) {
  if (!isShopifyConfigured) {
    throw new Error(
      'Shopify Storefront API environment variables are not configured.',
    );
  }

  const endpoint = `https://${DOMAIN}/api/${API_VERSION}/graphql.json`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error(`Shopify Storefront API HTTP ${response.status}`);
  }

  const json = await response.json();
  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join(', '));
  }

  return json.data;
}

export const PRODUCTS_QUERY = /* GraphQL */ `
  query GetBouquets($first: Int = 24, $after: String) {
    products(first: $first, after: $after) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        id
        handle
        title
        description
        availableForSale
        tags
        priceRange {
          minVariantPrice {
            amount
            currencyCode
          }
          maxVariantPrice {
            amount
            currencyCode
          }
        }
        images(first: 6) {
          nodes {
            id
            url
            altText
          }
        }
        variants(first: 10) {
          nodes {
            id
            title
            availableForSale
            price {
              amount
              currencyCode
            }
            selectedOptions {
              name
              value
            }
          }
        }
        badge: metafield(namespace: "ms_flowers", key: "badge") { value }
        subtitle: metafield(namespace: "ms_flowers", key: "subtitle") { value }
        dimensions: metafield(namespace: "ms_flowers", key: "dimensions") { value }
        wrapping: metafield(namespace: "ms_flowers", key: "wrapping") { value }
        stems: metafield(namespace: "ms_flowers", key: "stems") { value }
        palette: metafield(namespace: "ms_flowers", key: "palette") { value }
        collection: metafield(namespace: "ms_flowers", key: "collection") { value }
      }
    }
  }
`;

export const CART_CREATE_MUTATION = /* GraphQL */ `
  mutation CartCreate(
    $lines: [CartLineInput!]
    $attributes: [AttributeInput!]
    $discountCodes: [String!]
  ) {
    cartCreate(
      input: {
        lines: $lines
        attributes: $attributes
        discountCodes: $discountCodes
      }
    ) {
      cart {
        id
        checkoutUrl
        discountCodes {
          code
          applicable
        }
        discountAllocations {
          discountedAmount {
            amount
            currencyCode
          }
        }
        cost {
          subtotalAmount {
            amount
            currencyCode
          }
          totalAmount {
            amount
            currencyCode
          }
        }
      }
      userErrors {
        field
        message
      }
    }
  }
`;

function parseJsonMeta(field, fallback) {
  if (!field?.value) return fallback;
  try {
    return JSON.parse(field.value);
  } catch {
    return fallback;
  }
}

function inferAngle(altText = '', index = 0) {
  const lower = altText.toLowerCase();
  if (lower.includes('model')) return 'model';
  if (lower.includes('side')) return 'side';
  if (lower.includes('back')) return 'back';
  if (lower.includes('front')) return 'front';
  return ['front', 'side', 'back', 'model'][index] || `view-${index + 1}`;
}

export async function fetchShopifyProducts() {
  const allNodes = [];
  let hasNextPage = true;
  let after = null;

  while (hasNextPage) {
    const data = await shopifyFetch(PRODUCTS_QUERY, { first: 24, after });
    const connection = data.products;
    allNodes.push(...(connection?.nodes || []));
    hasNextPage = Boolean(connection?.pageInfo?.hasNextPage);
    after = connection?.pageInfo?.endCursor || null;
  }

  return allNodes.map((node) => {
    const images = node.images.nodes.map((img, i) => ({
      id: img.id,
      url: img.url,
      altText: img.altText || node.title,
      angle: inferAngle(img.altText, i),
    }));

    return {
      id: node.id,
      handle: node.handle,
      title: node.title,
      subtitle: node.subtitle?.value || node.tags?.[0] || 'Seasonal Arrangement',
      description: node.description,
      availableForSale: node.availableForSale,
      collection: node.collection?.value || 'the-bouquets',
      category:
        node.tags?.find((t) =>
          ['pastel-blues', 'blush-peach', 'statement', 'hand-tied'].includes(t),
        ) || 'all',
      tags: node.tags || [],
      featuredImage: images[0],
      images,
      variants: node.variants.nodes,
      priceRange: node.priceRange,
      metafields: {
        badge: node.badge?.value || 'Seasonal',
        palette: parseJsonMeta(node.palette, ['#E7E1D8', '#5C715E']),
        dimensions: node.dimensions?.value || 'Studio Standard',
        wrapping: node.wrapping?.value || 'Signature studio wrapping',
        stems: parseJsonMeta(node.stems, ['Seasonal Fresh Stems']),
      },
    };
  });
}

export async function createShopifyCheckout(
  lines,
  attributes = [],
  discountCodes = [],
) {
  const shopifyLines = lines.map((line) => ({
    merchandiseId: line.merchandiseId,
    quantity: line.quantity,
    attributes: line.attributes || [],
  }));
  const cleanDiscountCodes = Array.isArray(discountCodes)
    ? discountCodes.map((c) => String(c || '').trim()).filter(Boolean)
    : [];

  const data = await shopifyFetch(CART_CREATE_MUTATION, {
    lines: shopifyLines,
    attributes,
    discountCodes: cleanDiscountCodes,
  });

  const userErrors = data?.cartCreate?.userErrors || [];
  if (userErrors.length > 0) {
    throw new Error(userErrors.map((e) => e.message).join(', '));
  }

  return data.cartCreate.cart;
}
