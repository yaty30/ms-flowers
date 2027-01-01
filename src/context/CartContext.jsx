import i18n from '@/i18n';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  clampDeliveryDate,
  getDeliveryDateRange,
  isDeliveryDateValid,
} from '@/lib/deliveryDates';

const CART_STORAGE_KEY = 'ms_flowers_cart_v1';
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

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [lines, setLines] = useState(() => readStorage(CART_STORAGE_KEY, []));
  const [fulfillment, setFulfillmentState] = useState(() => {
    const saved = readStorage(FULFILLMENT_STORAGE_KEY, null);
    const { minIso } = getDeliveryDateRange();
    return {
      method: saved?.method === 'pickup' ? 'pickup' : 'delivery',
      date: isDeliveryDateValid(saved?.date) ? saved.date : minIso,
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
    // Keep all bouquet items aligned when the bag-level delivery date is updated
    if (patch.date !== undefined) {
      const validDate = clampDeliveryDate(patch.date);
      setLines((prev) =>
        prev.map((l) => {
          if (String(l.product?.id || '').startsWith('addon-')) return l;
          const rest = (l.attributes || []).filter(
            (a) => a.key !== 'Expected Delivery Date',
          );
          return {
            ...l,
            attributes: [
              { key: 'Expected Delivery Date', value: validDate },
              ...rest,
            ],
          };
        }),
      );
    }
  };

  const addLine = ({
    product,
    variant,
    giftNote = '',
    cardOption,
    cardTo = '',
    cardFrom = '',
    expectedDate,
  }) => {
    const cleanNote = giftNote.trim();
    const cleanTo = cardTo.trim();
    const cleanFrom = cardFrom.trim();
    const isAddon = String(product.id || '').startsWith('addon-');
    const attributes = [];

    if (!isAddon) {
      const resolvedDate = clampDeliveryDate(expectedDate || fulfillment.date);
      attributes.push({ key: 'Expected Delivery Date', value: resolvedDate });
      if (expectedDate && isDeliveryDateValid(expectedDate)) {
        setFulfillmentState((prev) => ({ ...prev, date: resolvedDate }));
      }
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
        const preserved = (l.attributes || []).filter(
          (a) => a.key === 'Expected Delivery Date',
        );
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
        return { ...l, attributes: [...preserved, ...cardAttrs] };
      }),
    );
  };

  const updateLineDeliveryDate = (lineId, isoDate) => {
    const validDate = clampDeliveryDate(isoDate);
    setLines((prev) => {
      const updated = prev.map((l) => {
        if (l.id !== lineId) return l;
        const rest = (l.attributes || []).filter(
          (a) => a.key !== 'Expected Delivery Date',
        );
        return {
          ...l,
          attributes: [
            { key: 'Expected Delivery Date', value: validDate },
            ...rest,
          ],
        };
      });

      const bouquetDates = new Set(
        updated
          .filter((l) => !String(l.product?.id || '').startsWith('addon-'))
          .map(
            (l) =>
              l.attributes?.find((a) => a.key === 'Expected Delivery Date')
                ?.value,
          )
          .filter(Boolean),
      );
      if (bouquetDates.size === 1) {
        setFulfillmentState((curr) => ({
          ...curr,
          date: [...bouquetDates][0],
        }));
      }
      return updated;
    });
  };

  const clearCart = () => setLines([]);

  const getFulfillmentAttributes = () => {
    const slot = TIME_SLOTS.find((s) => s.id === fulfillment.timeSlot);
    return [
      {
        key: 'Fulfillment Method',
        value: fulfillment.method === 'pickup' ? 'Studio Pickup' : 'Local Delivery',
      },
      { key: 'Preferred Date', value: fulfillment.date },
      { key: 'Time Window', value: slot?.label || fulfillment.timeSlot },
    ];
  };

  const value = useMemo(() => {
    const totalQuantity = lines.reduce((sum, l) => sum + l.quantity, 0);
    const subtotalAmount = lines.reduce(
      (sum, l) => sum + Number(l.variant.price.amount) * l.quantity,
      0,
    );
    const meetsMinimum =
      !appliedDiscount?.minimumOrderAmount ||
      subtotalAmount >= Number(appliedDiscount.minimumOrderAmount);
    const discountAmount =
      appliedDiscount && meetsMinimum && subtotalAmount > 0
        ? Math.round(
            subtotalAmount * (Number(appliedDiscount.discountPercent || 0) / 100) * 100,
          ) / 100
        : 0;
    const totalAmount = Math.max(0, Math.round((subtotalAmount - discountAmount) * 100) / 100);

    return {
      lines,
      totalQuantity,
      cost: {
        subtotalAmount: { amount: String(subtotalAmount), currencyCode: 'USD' },
        discountAmount: { amount: String(discountAmount), currencyCode: 'USD' },
        totalAmount: { amount: String(totalAmount), currencyCode: 'USD' },
      },
      appliedDiscount,
      applyDiscount,
      removeDiscount,
      fulfillment,
      setFulfillment,
      getFulfillmentAttributes,
      minDate: getDeliveryDateRange().minIso,
      maxDate: getDeliveryDateRange().maxIso,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      setIsOpen,
      addLine,
      updateQuantity,
      updateLineCard,
      updateLineDeliveryDate,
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
