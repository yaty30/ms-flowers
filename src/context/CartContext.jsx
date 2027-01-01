import i18n from '@/i18n';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

const CART_STORAGE_KEY = 'ms_flowers_cart_v1';
const FULFILLMENT_STORAGE_KEY = 'ms_flowers_fulfillment_v1';

export const TIME_SLOTS = [
  { id: 'morning', label: '10:00 – 13:00' },
  { id: 'afternoon', label: '13:00 – 17:00' },
  { id: 'evening', label: '17:00 – 20:00' },
];

function getTodayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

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
    const today = getTodayIso();
    return {
      method: saved?.method === 'pickup' ? 'pickup' : 'delivery',
      date: saved?.date && saved.date >= today ? saved.date : today,
      timeSlot: saved?.timeSlot || TIME_SLOTS[0].id,
    };
  });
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

  const setFulfillment = (patch) => {
    setFulfillmentState((prev) => ({ ...prev, ...patch }));
  };

  const addLine = ({ product, variant, giftNote = '', cardOption, cardTo = '', cardFrom = '' }) => {
    const cleanNote = giftNote.trim();
    const cleanTo = cardTo.trim();
    const cleanFrom = cardFrom.trim();
    const attributes = [];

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

    toast.success(i18n.t('added', { name: product.title, size: variant.title }));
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

    return {
      lines,
      totalQuantity,
      cost: {
        subtotalAmount: { amount: String(subtotalAmount), currencyCode: 'USD' },
      },
      fulfillment,
      setFulfillment,
      getFulfillmentAttributes,
      minDate: getTodayIso(),
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      setIsOpen,
      addLine,
      updateQuantity,
      removeLine,
      clearCart,
    };
  }, [lines, fulfillment, isOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
