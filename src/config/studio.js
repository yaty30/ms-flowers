import { MAX_LEAD_DAYS, MIN_LEAD_DAYS } from '@/lib/deliveryDates';

/**
 * Central studio metadata for About, Contact, and FAQ pages.
 * Update contact channels and pickup address here when ready for launch.
 */
export const STUDIO_INFO = {
  brandName: 'MS Flowers',
  leadDaysMin: MIN_LEAD_DAYS,
  leadDaysMax: MAX_LEAD_DAYS,
  // Set real studio details before production launch (null hides unconfigured links)
  email: null,
  whatsappNumber: null,
  instagramHandle: null,
  pickupAddress: null,
  contactEndpoint: import.meta.env.VITE_CONTACT_ENDPOINT || '',
};
