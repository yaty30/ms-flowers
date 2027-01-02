import i18n from '@/i18n';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { STORE_CONFIG } from '@/config/store';
import { isShopifyConfigured } from '@/lib/commerce/shopifyClient';
import { evaluateAppliedDiscount } from '@/lib/commerce/couponService';
import {
  clampDeliveryDate,
  findNextAvailableDeliveryDate,
  getDeliveryDateRange,
  isDeliveryDateValid,
} from '@/lib/deliveryDates';

const CART_STORAGE_KEY = 'ms_flowers_cart_v2';
const FULFILLMENT_STORAGE_KEY = 'ms_flowers_fulfillment_v1';
const DISCOUNT_STORAGE_KEY = 'ms_flowers_discount_v1';

export const TIME_SLOTS = [
  { id: 'morning', label: '10:00 – 13:00' },
  { id: 'afternoon', label: '13:00 – 17:00' },
  { id: 'evening', label: '17:00 – 20:00' },
];

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function loadInitialCartLines() {
  const stored = readStorage(CART_STORAGE_KEY, []);
  if (!Array.isArray(stored)) return [];
  if (!isShopifyConfigured) {
    // Discard stale preview lines whose currency does not match the current store currency
    return stored.filter(
      (line) =>
        line?.variant?.price?.currencyCode === STORE_CONFIG.defaultCurrency,
    );
  }
  return stored;
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [lines, setLines] = useState(loadInitialCartLines);
  const [fulfillment, setFulfillmentState] = useState(() => {
    const saved = readStorage(FULFILLMENT_STORAGE_KEY, null);
    const method = saved?.method === 'pickup' ? 'pickup' : 'delivery';
    const defaultDate = findNextAvailableDeliveryDate(null, method);
    return {
      method,
      date: isDeliveryDateValid(saved?.date) ? saved.date : defaultDate,
      timeSlot: saved?.timeSlot || TIME_SLOTS[0].id,
    };
  });
  const [appliedDiscount, setAppliedDiscount] = useState(() =>
    readStorage(DISCOUNT_STORAGE_KEY, null),
  );
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Ignore storage quota errors
    }
  }, [lines]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        FULFILLMENT_STORAGE_KEY,
        JSON.stringify(fulfillment),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [fulfillment]);

  useEffect(() => {
    try {
      if (appliedDiscount) {
        window.localStorage.setItem(
          DISCOUNT_STORAGE_KEY,
          JSON.stringify(appliedDiscount),
        );
      } else {
        window.localStorage.removeItem(DISCOUNT_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [appliedDiscount]);

  const applyDiscount = (discount) => {
    if (!discount?.code) return;
    setAppliedDiscount(discount);
  };

  const removeDiscount = () => setAppliedDiscount(null);

  const setFulfillment = (patch) => {
    setFulfillmentState((prev) => {
      const next = { ...prev, ...patch };
      if (patch.date !== undefined) {
        next.date = clampDeliveryDate(patch.date);
      }
      return next;
    });
  };

  const addLine = ({
    product,
    variant,
    giftNote = '',
    cardOption,
    cardTo = '',
    cardFrom = '',
    expectedDate,
    colourPalette = '',
  }) => {
    if (product?.availableForSale === false || variant?.availableForSale === false) {
      toast.error(i18n.t('states.cannotAddUnavailable'));
      return;
    }

    const cleanNote = giftNote.trim();
    const cleanTo = cardTo.trim();
    const cleanFrom = cardFrom.trim();
    const cleanPalette = colourPalette.trim();
    const attributes = [];

    if (cleanPalette) {
      attributes.push({ key: 'Colour Palette', value: cleanPalette });
    }

    // Single order-level delivery date: selecting a date on a PDP updates the order date
    if (expectedDate && isDeliveryDateValid(expectedDate)) {
      setFulfillmentState((prev) => ({
        ...prev,
        date: clampDeliveryDate(expectedDate),
      }));
    }

    if (cardOption === 'blank') {
      attributes.push({ key: 'Card Option', value: 'Blank Card' });
    } else if (cardOption === 'none') {
      attributes.push({ key: 'Card Option', value: 'No Card' });
    } else if (cleanNote || cleanTo || cleanFrom) {
      attributes.push({ key: 'Card Option', value: 'Printed Message' });
      if (cleanTo) attributes.push({ key: 'To', value: cleanTo });
      if (cleanFrom) attributes.push({ key: 'From', value: cleanFrom });
      if (cleanNote) attributes.push({ key: 'Gift Note', value: cleanNote });
    }

    const attrKey = attributes.map((a) => `${a.key}=${a.value}`).join('|');
    const lineId = `${variant.id}::${attrKey}`;

    setLines((prev) => {
      const existing = prev.find((l) => l.id === lineId);
      if (existing) {
        return prev.map((l) =>
          l.id === lineId ? { ...l, quantity: l.quantity + 1 } : l,
        );
      }
      return [
        ...prev,
        {
          id: lineId,
          merchandiseId: variant.id,
          product,
          variant,
          attributes,
          quantity: 1,
        },
      ];
    });

    if (!isOpen) {
      toast.success(i18n.t('addedToBag'), {
        duration: 3000,
        action: {
          label: `${i18n.t('viewBag')} →`,
          onClick: () => setIsOpen(true),
        },
      });
    }
  };

  const updateQuantity = (lineId, delta) => {
    setLines((prev) =>
      prev
        .map((l) =>
          l.id === lineId ? { ...l, quantity: l.quantity + delta } : l,
        )
        .filter((l) => l.quantity > 0),
    );
  };

  const removeLine = (lineId) => {
    setLines((prev) => prev.filter((l) => l.id !== lineId));
  };

  const updateLineCard = (
    lineId,
    { cardOption = 'print', cardTo = '', cardFrom = '', giftNote = '' },
  ) => {
    const cleanNote = giftNote.trim();
    const cleanTo = cardTo.trim();
    const cleanFrom = cardFrom.trim();

    setLines((prev) =>
      prev.map((l) => {
        if (l.id !== lineId) return l;
        const cardAttrs = [];
        if (cardOption === 'blank') {
          cardAttrs.push({ key: 'Card Option', value: 'Blank Card' });
        } else if (cardOption === 'none') {
          cardAttrs.push({ key: 'Card Option', value: 'No Card' });
        } else if (cleanNote || cleanTo || cleanFrom) {
          cardAttrs.push({ key: 'Card Option', value: 'Printed Message' });
          if (cleanTo) cardAttrs.push({ key: 'To', value: cleanTo });
          if (cleanFrom) cardAttrs.push({ key: 'From', value: cleanFrom });
          if (cleanNote) cardAttrs.push({ key: 'Gift Note', value: cleanNote });
        }
        return { ...l, attributes: cardAttrs };
      }),
    );
  };

  const clearCart = () => setLines([]);

  const getFulfillmentAttributes = () => {
    const slot = TIME_SLOTS.find((s) => s.id === fulfillment.timeSlot);
    return [
      {
        key: 'Fulfillment Method',
        value:
          fulfillment.method === 'pickup' ? 'Studio Pickup' : 'Local Delivery',
      },
      { key: 'Preferred Date', value: fulfillment.date },
      { key: 'Time Window', value: slot?.label || fulfillment.timeSlot },
    ];
  };

  const value = useMemo(() => {
    const currencyCode =
      lines[0]?.variant?.price?.currencyCode || STORE_CONFIG.defaultCurrency;
    const totalQuantity = lines.reduce((sum, l) => sum + l.quantity, 0);
    const subtotalAmount = lines.reduce(
      (sum, l) => sum + Number(l.variant.price.amount) * l.quantity,
      0,
    );
    const discountStatus = evaluateAppliedDiscount(appliedDiscount, {
      lines,
      subtotal: subtotalAmount,
    });
    const discountAmount = discountStatus.discountAmount;
    const totalAmount = Math.max(
      0,
      Math.round((subtotalAmount - discountAmount) * 100) / 100,
    );

    const { minIso, maxIso } = getDeliveryDateRange();

    return {
      lines,
      totalQuantity,
      currencyCode,
      cost: {
        subtotalAmount: { amount: String(subtotalAmount), currencyCode },
        discountAmount: { amount: String(discountAmount), currencyCode },
        totalAmount: { amount: String(totalAmount), currencyCode },
      },
      appliedDiscount,
      discountStatus,
      applyDiscount,
      removeDiscount,
      fulfillment,
      setFulfillment,
      getFulfillmentAttributes,
      minDate: minIso,
      maxDate: maxIso,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      setIsOpen,
      addLine,
      updateQuantity,
      updateLineCard,
      removeLine,
      clearCart,
    };
  }, [lines, appliedDiscount, fulfillment, isOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
