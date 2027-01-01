export const MIN_LEAD_DAYS = 4;
export const MAX_LEAD_DAYS = 30;

export function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(iso) {
  if (!iso || typeof iso !== 'string') return undefined;
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return undefined;
  const [y, m, d] = parts;
  return new Date(y, m - 1, d);
}

export function startOfLocalDay(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date, days) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

export function getDeliveryDateRange(now = new Date()) {
  const today = startOfLocalDay(now);
  const minDate = addDays(today, MIN_LEAD_DAYS);
  const maxDate = addDays(today, MAX_LEAD_DAYS);
  return {
    today,
    minDate,
    maxDate,
    minIso: toIsoDate(minDate),
    maxIso: toIsoDate(maxDate),
  };
}

export function isDeliveryDateValid(isoDate, now = new Date()) {
  if (!isoDate) return false;
  const { minIso, maxIso } = getDeliveryDateRange(now);
  return isoDate >= minIso && isoDate <= maxIso;
}

export function clampDeliveryDate(isoDate, now = new Date()) {
  const { minIso, maxIso } = getDeliveryDateRange(now);
  if (!isoDate || isoDate < minIso) return minIso;
  if (isoDate > maxIso) return maxIso;
  return isoDate;
}

export function formatDeliveryDate(isoDate, lang) {
  const parsed = parseIsoDate(isoDate);
  if (!parsed) return isoDate || '';
  if (lang?.startsWith('zh')) {
    return `${parsed.getFullYear()}年${parsed.getMonth() + 1}月${parsed.getDate()}日`;
  }
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
