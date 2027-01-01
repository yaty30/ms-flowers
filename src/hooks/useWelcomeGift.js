import { useCallback, useEffect, useRef, useState } from 'react';
import { WELCOME_GIFT_CONFIG } from '@/config/welcomeGift';
import { claimWelcomeGift } from '@/lib/commerce/welcomeGiftService';
import { loadPreviewOrders } from '@/data/orders';

const DISMISSED_UNTIL_KEY = 'ms_flowers_welcome_dismissed_until_v1';
const CLAIMED_OFFER_KEY = 'ms_flowers_welcome_claimed_v1';
const SUBSCRIBED_KEY = 'ms_flowers_newsletter_subscribed_v1';
const SESSION_SHOWN_KEY = 'ms_flowers_welcome_shown_session_v1';

export function markNewsletterSubscribed() {
  try {
    window.localStorage.setItem(SUBSCRIBED_KEY, '1');
  } catch {
    // Ignore storage errors
  }
}

function isNewsletterSubscribed() {
  try {
    return window.localStorage.getItem(SUBSCRIBED_KEY) === '1';
  } catch {
    return false;
  }
}

function readJsonStorage(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function isDismissedActive() {
  try {
    const until = Number(window.localStorage.getItem(DISMISSED_UNTIL_KEY) || 0);
    return until > Date.now();
  } catch {
    return false;
  }
}

function hasShownThisSession() {
  try {
    return window.sessionStorage.getItem(SESSION_SHOWN_KEY) === '1';
  } catch {
    return false;
  }
}

function markShownThisSession() {
  try {
    window.sessionStorage.setItem(SESSION_SHOWN_KEY, '1');
  } catch {
    // Ignore sessionStorage errors
  }
}

function isUserTypingInForm() {
  const el = document.activeElement;
  if (!el) return false;
  const tag = el.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    el.isContentEditable
  );
}

export function useWelcomeGift({
  blocked = false,
  hasAppliedWelcomeDiscount = false,
  hasPurchased = false,
}) {
  const [open, setOpen] = useState(false);
  const [claimedOffer, setClaimedOffer] = useState(() =>
    readJsonStorage(CLAIMED_OFFER_KEY, null),
  );
  const [dismissed, setDismissed] = useState(() => isDismissedActive());
  const [submitting, setSubmitting] = useState(false);
  const [errorCode, setErrorCode] = useState(null);
  const submittingRef = useRef(false);

  const alreadySubscribed = isNewsletterSubscribed();
  const existingCustomer = hasPurchased || loadPreviewOrders().length > 0;

  const isEligibleForAutoDisplay =
    WELCOME_GIFT_CONFIG.enabled &&
    !claimedOffer &&
    !alreadySubscribed &&
    !existingCustomer &&
    !dismissed &&
    !hasAppliedWelcomeDiscount &&
    !hasShownThisSession();

  const tryAutoOpen = useCallback(() => {
    if (blocked) return false;
    if (isUserTypingInForm()) return false;
    if (document.querySelector('[role="dialog"]')) return false;
    if (hasShownThisSession() || isDismissedActive()) return false;

    markShownThisSession();
    setOpen(true);
    return true;
  }, [blocked]);

  // Trigger after 10s of active browsing OR 30% page scroll (whichever occurs first)
  useEffect(() => {
    if (!isEligibleForAutoDisplay || open || blocked) return undefined;

    let triggered = false;
    const triggerOnce = () => {
      if (triggered) return;
      if (tryAutoOpen()) {
        triggered = true;
      }
    };

    const timer = window.setTimeout(
      triggerOnce,
      WELCOME_GIFT_CONFIG.displayDelayMs,
    );

    const onScroll = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const ratio = window.scrollY / scrollable;
      if (ratio >= WELCOME_GIFT_CONFIG.scrollTriggerRatio) {
        triggerOnce();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, [isEligibleForAutoDisplay, open, blocked, tryAutoOpen]);

  const dismiss = useCallback(() => {
    setOpen(false);
    setErrorCode(null);
    markShownThisSession();
    if (!claimedOffer) {
      const until =
        Date.now() + WELCOME_GIFT_CONFIG.dismissDurationDays * 86_400_000;
      try {
        window.localStorage.setItem(DISMISSED_UNTIL_KEY, String(until));
      } catch {
        // Ignore storage quota errors
      }
      setDismissed(true);
    }
  }, [claimedOffer]);

  const openManually = useCallback(() => {
    setErrorCode(null);
    setOpen(true);
  }, []);

  const submitEmail = useCallback(async ({ email, locale }) => {
    if (submittingRef.current) return null;
    submittingRef.current = true;
    setSubmitting(true);
    setErrorCode(null);

    try {
      const offer = await claimWelcomeGift({ email, locale });
      setClaimedOffer(offer);
      try {
        window.localStorage.setItem(CLAIMED_OFFER_KEY, JSON.stringify(offer));
        window.localStorage.removeItem(DISMISSED_UNTIL_KEY);
      } catch {
        // Ignore storage quota errors
      }
      setDismissed(false);
      markShownThisSession();
      return offer;
    } catch (err) {
      setErrorCode(err?.code || 'SUBSCRIPTION_FAILED');
      return null;
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }, []);

  const showFloatingTab =
    WELCOME_GIFT_CONFIG.enabled &&
    dismissed &&
    !claimedOffer &&
    !alreadySubscribed &&
    !existingCustomer &&
    !hasAppliedWelcomeDiscount &&
    !open &&
    !blocked;

  return {
    open,
    setOpen: (next) => {
      if (!next) dismiss();
      else openManually();
    },
    openManually,
    dismiss,
    claimedOffer,
    submitting,
    errorCode,
    clearError: () => setErrorCode(null),
    submitEmail,
    showFloatingTab,
  };
}
