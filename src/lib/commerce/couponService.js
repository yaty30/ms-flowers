import { addDays, toIsoDate } from '@/lib/deliveryDates';

/**
 * Simulated promo code catalogue for frontend prototyping.
 * In production, Shopify Storefront / backend APIs validate eligibility,
 * redemption limits, expiry, and discount calculations authoritatively.
 */
export const MOCK_COUPONS = [
  {
    code: 'WELCOME10',
    discountPercent: 10,
    minimumOrderAmount: 0,
    eligibleCollection: null,
    combinable: false,
    status: 'active',
  },
  {
    code: 'ATELIER15',
    discountPercent: 15,
    minimumOrderAmount: 1500,
    eligibleCollection: null,
    combinable: false,
    status: 'active',
  },
  {
    code: 'GALERIE10',
    discountPercent: 10,
    minimumOrderAmount: 0,
    eligibleCollection: 'la-collection-galerie',
    combinable: false,
    status: 'active',
  },
  {
    code: 'EXPIRED10',
    discountPercent: 10,
    minimumOrderAmount: 0,
    eligibleCollection: null,
    combinable: false,
    status: 'expired',
  },
  {
    code: 'USED10',
    discountPercent: 10,
    minimumOrderAmount: 0,
    eligibleCollection: null,
    combinable: false,
    status: 'redeemed',
  },
];

function computeEligibleSubtotal(lines, eligibleCollection) {
  return lines.reduce((sum, line) => {
    const isAddon = String(line.product?.id || '').startsWith('addon-');
    if (eligibleCollection) {
      if (isAddon) return sum;
      const col = line.product?.collection || 'the-bouquets';
      if (col !== eligibleCollection) return sum;
    }
    return sum + Number(line.variant?.price?.amount || 0) * line.quantity;
  }, 0);
}

/**
 * Re-evaluates an already-applied discount against current cart contents.
 */
export function evaluateAppliedDiscount(discount, { lines, subtotal }) {
  if (!discount) {
    return { active: false, discountAmount: 0, reason: null, remainingAmount: 0 };
  }

  const eligibleSubtotal = computeEligibleSubtotal(
    lines,
    discount.eligibleCollection || null,
  );

  if (discount.eligibleCollection && eligibleSubtotal <= 0) {
    return {
      active: false,
      discountAmount: 0,
      reason: 'INELIGIBLE_ITEMS',
      remainingAmount: 0,
    };
  }

  const minAmount = Number(discount.minimumOrderAmount || 0);
  if (minAmount > 0 && subtotal < minAmount) {
    return {
      active: false,
      discountAmount: 0,
      reason: 'MIN_NOT_MET',
      remainingAmount: Math.max(0, Math.round((minAmount - subtotal) * 100) / 100),
    };
  }

  const base = discount.eligibleCollection ? eligibleSubtotal : subtotal;
  const amount =
    base > 0
      ? Math.round(base * (Number(discount.discountPercent || 0) / 100) * 100) / 100
      : 0;

  return {
    active: amount > 0,
    discountAmount: amount,
    reason: null,
    remainingAmount: 0,
  };
}

/**
 * Validates a user-entered coupon code asynchronously (simulated latency).
 */
export async function validatePromoCode({
  rawCode,
  lines,
  subtotal,
  existingDiscount,
}) {
  await new Promise((resolve) => setTimeout(resolve, 260));

  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) {
    return { ok: false, errorCode: 'EMPTY' };
  }

  if (
    existingDiscount &&
    existingDiscount.code?.toUpperCase() !== code &&
    !existingDiscount.combinable
  ) {
    return { ok: false, errorCode: 'CONFLICTING_DISCOUNT' };
  }

  let matched = MOCK_COUPONS.find((c) => c.code === code);
  if (!matched && /^MS-PREVIEW-[A-Z0-9]{4,8}$/.test(code)) {
    matched = {
      code,
      discountPercent: 10,
      minimumOrderAmount: 0,
      eligibleCollection: null,
      combinable: false,
      status: 'active',
    };
  }

  if (!matched) {
    return { ok: false, errorCode: 'INVALID' };
  }
  if (matched.status === 'expired') {
    return { ok: false, errorCode: 'EXPIRED' };
  }
  if (matched.status === 'redeemed') {
    return { ok: false, errorCode: 'ALREADY_REDEEMED' };
  }

  const discount = {
    code: matched.code,
    discountPercent: matched.discountPercent,
    minimumOrderAmount: matched.minimumOrderAmount,
    eligibleCollection: matched.eligibleCollection,
    combinable: matched.combinable,
    expiresAt: toIsoDate(addDays(new Date(), 14)),
    isPreview: true,
  };

  const check = evaluateAppliedDiscount(discount, { lines, subtotal });
  if (!check.active && check.reason === 'MIN_NOT_MET') {
    return {
      ok: false,
      errorCode: 'MIN_NOT_MET',
      remainingAmount: check.remainingAmount,
      minimumOrderAmount: matched.minimumOrderAmount,
    };
  }
  if (!check.active && check.reason === 'INELIGIBLE_ITEMS') {
    return {
      ok: false,
      errorCode: 'INELIGIBLE_ITEMS',
    };
  }

  return { ok: true, discount };
}
