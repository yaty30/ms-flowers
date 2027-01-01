const STORAGE_KEY = 'ms_flowers_preview_orders_v1';

export const ORDER_STEPS = [
  'confirmed',
  'crafting',
  'inspected',
  'dispatched',
  'delivered',
];

export const SAMPLE_ORDERS = [
  {
    orderNumber: 'MS-2026-0814',
    statusIndex: 3, // Out for dedicated delivery
    fulfillmentMethod: 'delivery',
    scheduledDate: '2026-05-18',
    timeSlot: '14:00 – 18:00',
    currencyCode: 'USD',
    totalAmount: '108',
    isSample: true,
    items: [
      {
        handle: 'water-lilies',
        variantKey: 'standard',
        quantity: 1,
        unitPrice: '108',
        cardNote: {
          to: 'Clara',
          from: 'Ethan',
          message: 'May every quiet afternoon feel like Giverny.',
        },
      },
    ],
    timestamps: {
      confirmed: '2026-05-17 18:42',
      crafting: '2026-05-18 09:15',
      inspected: '2026-05-18 12:30',
      dispatched: '2026-05-18 14:10',
    },
  },
  {
    orderNumber: 'MS-2026-0829',
    statusIndex: 1, // Handcrafting in studio
    fulfillmentMethod: 'pickup',
    scheduledDate: '2026-05-19',
    timeSlot: '10:00 – 14:00',
    currencyCode: 'USD',
    totalAmount: '148',
    isSample: true,
    items: [
      {
        handle: 'starry-night',
        variantKey: 'deluxe',
        quantity: 1,
        unitPrice: '148',
      },
    ],
    timestamps: {
      confirmed: '2026-05-18 20:05',
      crafting: '2026-05-19 08:40',
    },
  },
  {
    orderNumber: 'MS-2026-0792',
    statusIndex: 4, // Delivered
    fulfillmentMethod: 'delivery',
    scheduledDate: '2026-05-12',
    timeSlot: '10:00 – 14:00',
    currencyCode: 'USD',
    totalAmount: '78',
    isSample: true,
    items: [
      {
        handle: 'blush-and-sky',
        variantKey: 'standard',
        quantity: 1,
        unitPrice: '78',
      },
    ],
    timestamps: {
      confirmed: '2026-05-11 16:20',
      crafting: '2026-05-12 08:30',
      inspected: '2026-05-12 10:05',
      dispatched: '2026-05-12 10:45',
      delivered: '2026-05-12 12:18',
    },
  },
];

function normalizeOrderNumber(value) {
  return String(value || '')
    .trim()
    .replace(/^#/, '')
    .toUpperCase();
}

export function loadPreviewOrders() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePreviewOrder({ lines, cost, fulfillment, slotLabel }) {
  const randomDigits = String(Math.floor(1000 + Math.random() * 9000));
  const year = new Date().getFullYear();
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

  const order = {
    orderNumber: `MS-${year}-${randomDigits}`,
    statusIndex: 0,
    fulfillmentMethod: fulfillment.method || 'delivery',
    scheduledDate: fulfillment.date,
    timeSlot: slotLabel || fulfillment.timeSlot,
    currencyCode: cost?.subtotalAmount?.currencyCode || 'USD',
    totalAmount: String(cost?.subtotalAmount?.amount || '0'),
    isPreview: true,
    items: lines.map((line) => {
      const cardTo = line.attributes?.find((a) => a.key === 'To')?.value;
      const cardFrom = line.attributes?.find((a) => a.key === 'From')?.value;
      const message = line.attributes?.find((a) => a.key === 'Gift Note')?.value;
      const variantKey = line.variant?.id?.endsWith('-deluxe')
        ? 'deluxe'
        : 'standard';

      return {
        handle: line.product?.handle || null,
        fallbackTitle: line.product?.title || '',
        fallbackImage: line.product?.featuredImage?.url || '',
        variantKey,
        variantTitle: line.variant?.title || '',
        quantity: line.quantity || 1,
        unitPrice: String(line.variant?.price?.amount || '0'),
        cardNote:
          cardTo || cardFrom || message
            ? { to: cardTo, from: cardFrom, message }
            : undefined,
      };
    }),
    timestamps: {
      confirmed: timestamp,
    },
  };

  try {
    const existing = loadPreviewOrders();
    const next = [order, ...existing].slice(0, 10);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }

  return order;
}

export function findOrderByNumber(query) {
  const target = normalizeOrderNumber(query);
  if (!target) return null;

  const previewOrders = loadPreviewOrders();
  const matchPreview = previewOrders.find(
    (o) => normalizeOrderNumber(o.orderNumber) === target,
  );
  if (matchPreview) return matchPreview;

  return (
    SAMPLE_ORDERS.find(
      (o) => normalizeOrderNumber(o.orderNumber) === target,
    ) || null
  );
}
