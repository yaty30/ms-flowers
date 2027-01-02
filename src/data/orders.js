import { STORE_CONFIG } from '@/config/store';

const STORAGE_KEY = 'ms_flowers_preview_orders_v2';
const CURRENCY = STORE_CONFIG.defaultCurrency;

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
    currencyCode: CURRENCY,
    subtotalAmount: '840',
    discountAmount: '0',
    deliveryFee: null,
    totalAmount: '840',
    isSample: true,
    items: [
      {
        handle: 'water-lilies',
        variantKey: 'standard',
        quantity: 1,
        unitPrice: '840',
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
    currencyCode: CURRENCY,
    subtotalAmount: '1180',
    discountAmount: '0',
    deliveryFee: '0',
    totalAmount: '1180',
    isSample: true,
    items: [
      {
        handle: 'starry-night',
        variantKey: 'deluxe',
        quantity: 1,
        unitPrice: '1180',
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
    currencyCode: CURRENCY,
    subtotalAmount: '620',
    discountAmount: '0',
    deliveryFee: null,
    totalAmount: '620',
    isSample: true,
    items: [
      {
        handle: 'blush-and-sky',
        variantKey: 'standard',
        quantity: 1,
        unitPrice: '620',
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
  {
    orderNumber: 'MS-2026-0755',
    statusIndex: 0,
    cancelled: true,
    cancelledAt: '2026-05-09 11:05',
    cancellationReasonKey: 'customerRequest',
    fulfillmentMethod: 'pickup',
    scheduledDate: '2026-05-14',
    timeSlot: '13:00 – 17:00',
    currencyCode: CURRENCY,
    subtotalAmount: '920',
    discountAmount: '92',
    discountCode: 'WELCOME10',
    discountPercent: 10,
    deliveryFee: '0',
    totalAmount: '828',
    isSample: true,
    items: [
      {
        handle: 'the-kiss',
        variantKey: 'standard',
        quantity: 1,
        unitPrice: '920',
      },
    ],
    timestamps: {
      confirmed: '2026-05-08 19:30',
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

export function savePreviewOrder({
  lines,
  cost,
  fulfillment,
  slotLabel,
  appliedDiscount = null,
}) {
  const randomDigits = String(Math.floor(1000 + Math.random() * 9000));
  const year = new Date().getFullYear();
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

  const subtotalAmount = String(cost?.subtotalAmount?.amount || '0');
  const discountAmount = String(cost?.discountAmount?.amount || '0');
  const totalAmount = String(
    cost?.totalAmount?.amount ?? cost?.subtotalAmount?.amount ?? '0',
  );
  const currencyCode =
    cost?.totalAmount?.currencyCode ||
    cost?.subtotalAmount?.currencyCode ||
    CURRENCY;

  const qualifiesFreeDelivery =
    fulfillment.method === 'pickup' ||
    Number(subtotalAmount) >= STORE_CONFIG.freeDeliveryThreshold;

  const order = {
    orderNumber: `MS-${year}-${randomDigits}`,
    statusIndex: 0,
    fulfillmentMethod: fulfillment.method || 'delivery',
    scheduledDate: fulfillment.date,
    timeSlot: slotLabel || fulfillment.timeSlot,
    currencyCode,
    subtotalAmount,
    discountAmount,
    discountCode:
      Number(discountAmount) > 0 && appliedDiscount?.code
        ? appliedDiscount.code
        : null,
    discountPercent:
      Number(discountAmount) > 0 && appliedDiscount?.discountPercent
        ? appliedDiscount.discountPercent
        : null,
    deliveryFee: qualifiesFreeDelivery ? '0' : null,
    totalAmount,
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

export function cancelPreviewOrder(orderNumber) {
  const target = normalizeOrderNumber(orderNumber);
  if (!target) return null;

  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const cancelledAt = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

  const existing = loadPreviewOrders();
  let updatedOrder = null;
  const next = existing.map((o) => {
    if (normalizeOrderNumber(o.orderNumber) !== target) return o;
    updatedOrder = {
      ...o,
      cancelled: true,
      cancelledAt,
      cancellationReasonKey: 'customerRequest',
    };
    return updatedOrder;
  });

  if (updatedOrder) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return updatedOrder;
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
