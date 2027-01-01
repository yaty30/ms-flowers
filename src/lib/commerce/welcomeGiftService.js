import { WELCOME_GIFT_CONFIG } from '@/config/welcomeGift';
import { addDays, toIsoDate } from '@/lib/deliveryDates';

const PREVIEW_SUBSCRIBERS_KEY = 'ms_flowers_welcome_preview_subscribers_v1';
const WELCOME_GIFT_ENDPOINT =
  import.meta.env.VITE_WELCOME_GIFT_ENDPOINT?.trim() || '';

export const isWelcomeGiftBackendConfigured = Boolean(WELCOME_GIFT_ENDPOINT);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email) {
  return EMAIL_REGEX.test(String(email || '').trim());
}

function readPreviewSubscribers() {
  try {
    const raw = window.localStorage.getItem(PREVIEW_SUBSCRIBERS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writePreviewSubscribers(map) {
  try {
    window.localStorage.setItem(PREVIEW_SUBSCRIBERS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

function generatePreviewCouponCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `MS-PREVIEW-${suffix}`;
}

/**
 * Submits a newsletter subscription & requests a unique welcome coupon.
 *
 * - Production: delegates to VITE_WELCOME_GIFT_ENDPOINT (server-side proxy
 *   that talks to Shopify Admin / Klaviyo / commerce backend without ever
 *   exposing admin credentials to the browser).
 * - Development Preview (when no backend endpoint is configured): returns an
 *   explicitly labelled preview offer (`isPreview: true`) so the full UX can
 *   be evaluated without falsely confirming a live subscription or email send.
 */
export async function claimWelcomeGift({ email, locale = 'zh-Hant' }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();

  if (!isValidEmail(normalizedEmail)) {
    const err = new Error('INVALID_EMAIL');
    err.code = 'INVALID_EMAIL';
    throw err;
  }

  if (isWelcomeGiftBackendConfigured) {
    const response = await fetch(WELCOME_GIFT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: normalizedEmail, locale }),
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      const err = new Error(payload.message || 'SUBSCRIPTION_FAILED');
      err.code = payload.code || 'SUBSCRIPTION_FAILED';
      throw err;
    }

    const data = await response.json();
    return {
      status: data.status || 'created',
      code: data.code,
      discountPercent:
        data.discountPercent ?? WELCOME_GIFT_CONFIG.discountPercent,
      minimumOrderAmount:
        data.minimumOrderAmount ?? WELCOME_GIFT_CONFIG.minimumOrderAmount,
      expiresAt: data.expiresAt,
      firstOrderOnly:
        data.firstOrderOnly ?? WELCOME_GIFT_CONFIG.firstOrderOnly,
      combinable:
        data.combinable ?? WELCOME_GIFT_CONFIG.combinableWithOtherDiscounts,
      isPreview: false,
    };
  }

  // Explicitly labelled local development preview (no backend configured)
  await new Promise((resolve) => setTimeout(resolve, 420));

  const subscribers = readPreviewSubscribers();
  if (subscribers[normalizedEmail]) {
    return {
      ...subscribers[normalizedEmail],
      status: 'existing_subscriber',
      isPreview: true,
    };
  }

  const expiresAt = toIsoDate(
    addDays(new Date(), WELCOME_GIFT_CONFIG.validityDays),
  );

  const previewOffer = {
    status: 'created',
    code: generatePreviewCouponCode(),
    discountPercent: WELCOME_GIFT_CONFIG.discountPercent,
    minimumOrderAmount: WELCOME_GIFT_CONFIG.minimumOrderAmount,
    expiresAt,
    firstOrderOnly: WELCOME_GIFT_CONFIG.firstOrderOnly,
    combinable: WELCOME_GIFT_CONFIG.combinableWithOtherDiscounts,
    isPreview: true,
  };

  subscribers[normalizedEmail] = previewOffer;
  writePreviewSubscribers(subscribers);

  return previewOffer;
}
