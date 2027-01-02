/**
 * Configurable homepage hero campaign.
 * Update `collectionId`, `featuredProductHandle`, or `copyKeys` to rotate
 * seasonal or editorial campaigns without changing Hero layout code.
 */
export const HERO_CAMPAIGN = {
  id: 'la-collection-galerie',
  collectionId: 'la-collection-galerie',
  featuredProductHandle: 'starry-night',
  fallbackProductHandle: 'the-kiss',
  copyKeys: {
    eyebrow: 'heroCampaign.eyebrow',
    headlineLine1: 'heroCampaign.headlineLine1',
    headlineLine2: 'heroCampaign.headlineLine2',
    description: 'heroCampaign.description',
    cta: 'heroCampaign.cta',
  },
};

export function resolveHeroProduct(products, campaign = HERO_CAMPAIGN) {
  if (!Array.isArray(products) || products.length === 0) return null;
  return (
    products.find((p) => p.handle === campaign.featuredProductHandle) ||
    products.find((p) => p.handle === campaign.fallbackProductHandle) ||
    products.find((p) => p.collection === campaign.collectionId) ||
    products[0]
  );
}
