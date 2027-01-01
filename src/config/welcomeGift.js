/**
 * Central configuration for "The Welcome Gift — 初遇禮遇" campaign.
 * Backend validation (Shopify / commerce API) remains the source of truth
 * for coupon eligibility, expiry, and discount calculation in production.
 */
export const WELCOME_GIFT_CONFIG = {
  enabled: true,
  discountPercent: 10,
  minimumOrderAmount: 0,
  validityDays: 14,
  firstOrderOnly: true,
  combinableWithOtherDiscounts: false,
  displayDelayMs: 10_000,
  scrollTriggerRatio: 0.3,
  dismissDurationDays: 14,
  photoPath: '/images/unboxing/card.jpg',
  // Set to a real privacy policy URL/route once published (null hides misleading links)
  privacyPolicyPath: null,
};
