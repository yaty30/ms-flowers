import {
  STORE_CONFIG,
  isNewsletterBackendConfigured,
} from '@/config/store';
import { isValidEmail } from './welcomeGiftService';

/**
 * Submits a footer newsletter subscription.
 *
 * - Production (when VITE_NEWSLETTER_ENDPOINT is configured): posts to the
 *   backend service and returns { ok: true, isPreview: false } only after a
 *   verified 2xx response.
 * - Preview mode (when no backend endpoint is configured): returns
 *   { ok: false, isPreview: true } so the UI never falsely confirms a live
 *   subscription or suppresses welcome gift eligibility.
 */
export async function subscribeNewsletter({ email, locale = 'zh-Hant' }) {
  const normalized = String(email || '').trim().toLowerCase();

  if (!isValidEmail(normalized)) {
    const err = new Error('INVALID_EMAIL');
    err.code = 'INVALID_EMAIL';
    throw err;
  }

  if (!isNewsletterBackendConfigured) {
    return { ok: false, isPreview: true };
  }

  const response = await fetch(STORE_CONFIG.newsletterEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: normalized, locale, source: 'footer' }),
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    const err = new Error(payload.message || 'SUBSCRIBE_FAILED');
    err.code = payload.code || 'SUBSCRIBE_FAILED';
    throw err;
  }

  return { ok: true, isPreview: false };
}
