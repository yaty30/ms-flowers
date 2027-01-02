import React, { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  RotateCcw,
  ShoppingBag,
  Tag,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart, TIME_SLOTS } from '@/context/CartContext';
import { useDevScenarios } from '@/context/DevScenarioContext';
import { ADD_ONS, localizeAddon } from '@/data/addons';
import { savePreviewOrder } from '@/data/orders';
import { validatePromoCode } from '@/lib/commerce/couponService';
import {
  getDeliveryDateStatus,
  getTimeSlotStatus,
} from '@/lib/deliveryDates';
import {
  formatMoney,
  isShopifyConfigured,
  createShopifyCheckout,
} from '@/lib/commerce';
import {
  CartItemRow,
  ComplementaryGiftsAccordion,
  DeliveryPreferencesAccordion,
  FREE_DELIVERY_THRESHOLD,
  FreeDeliveryIndicator,
  OrderPreviewPanel,
} from '@/components/CartShared';
import { toast } from 'sonner';

/**
 * Full order-configuration page (/cart):
 * Greeting card editing, complementary gifts, promo code validation,
 * single order delivery date & time window, availability guards,
 * and Shopify checkout (or demonstration preview order).
 */
export default function CartPage({ products }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { scenarios } = useDevScenarios();
  const {
    lines,
    totalQuantity,
    currencyCode,
    cost,
    appliedDiscount,
    discountStatus,
    applyDiscount,
    removeDiscount,
    fulfillment,
    setFulfillment,
    getFulfillmentAttributes,
    addLine,
    updateQuantity,
    updateLineCard,
    removeLine,
  } = useCart();

  const [previewing, setPreviewing] = useState(false);
  const [previewOrderNumber, setPreviewOrderNumber] = useState('');
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState(null);
  const checkoutLockRef = useRef(false);

  const [promoInput, setPromoInput] = useState('');
  const [promoApplying, setPromoApplying] = useState(false);
  const [promoError, setPromoError] = useState(null);

  const localizedAddons = useMemo(
    () => ADD_ONS.map((addon) => localizeAddon(addon, t)),
    [t],
  );

  const suggestedAddons = useMemo(
    () =>
      localizedAddons.filter(
        (addon) => !lines.some((l) => l.product.id === addon.id),
      ),
    [localizedAddons, lines],
  );

  const isLineUnavailable = (line, index) => {
    if (scenarios.checkout === 'item_unavailable' && index === 0) return true;
    const matched = products.find((p) => p.id === line.product.id);
    if (!matched) return false;
    if (matched.availableForSale === false) return true;
    const matchedVariant = matched.variants?.find(
      (v) => v.id === line.variant.id,
    );
    return matchedVariant?.availableForSale === false;
  };

  const unavailableLineIds = lines
    .filter((line, idx) => isLineUnavailable(line, idx))
    .map((line) => line.id);

  const dateStatus = getDeliveryDateStatus(
    fulfillment.date,
    fulfillment.method,
    scenarios.delivery,
    new Date(),
    fulfillment.date,
  );
  const slotStatus = getTimeSlotStatus(
    fulfillment.date,
    fulfillment.timeSlot,
    fulfillment.method,
    scenarios.delivery,
  );
  const hasDeliveryConflict =
    dateStatus !== 'available' || slotStatus !== 'available';

  const activeSlotLabel =
    TIME_SLOTS.find((s) => s.id === fulfillment.timeSlot)?.label ||
    fulfillment.timeSlot;

  const subtotalNum = Number(cost.subtotalAmount.amount || 0);
  const freeDeliveryQualified =
    fulfillment.method === 'pickup' || subtotalNum >= FREE_DELIVERY_THRESHOLD;

  const canCheckout =
    !checkingOut &&
    unavailableLineIds.length === 0 &&
    !hasDeliveryConflict;

  const formatCouponError = (result) => {
    if (!result?.errorCode) return null;
    if (result.errorCode === 'MIN_NOT_MET') {
      return t('states.couponMinNotMet', {
        amount: formatMoney({
          amount: result.remainingAmount,
          currencyCode,
        }),
      });
    }
    const map = {
      EMPTY: t('states.couponInvalid'),
      INVALID: t('states.couponInvalid'),
      EXPIRED: t('states.couponExpired'),
      ALREADY_REDEEMED: t('states.couponRedeemed'),
      INELIGIBLE_ITEMS: t('states.couponIneligible'),
      CONFLICTING_DISCOUNT: t('states.couponConflict'),
    };
    return map[result.errorCode] || t('states.couponInvalid');
  };

  const handleApplyPromo = async (e) => {
    e.preventDefault();
    if (promoApplying) return;
    setPromoApplying(true);
    setPromoError(null);
    try {
      const res = await validatePromoCode({
        rawCode: promoInput,
        lines,
        subtotal: subtotalNum,
        existingDiscount: appliedDiscount,
      });
      if (!res.ok) {
        setPromoError(formatCouponError(res));
        return;
      }
      applyDiscount(res.discount);
      setPromoInput('');
      toast.success(t('states.couponApplied', { code: res.discount.code }));
    } finally {
      setPromoApplying(false);
    }
  };

  const handleCheckout = async () => {
    if (!canCheckout || checkoutLockRef.current) return;
    checkoutLockRef.current = true;
    setCheckingOut(true);
    setCheckoutError(null);

    try {
      if (scenarios.checkout === 'network_error') {
        await new Promise((resolve) => setTimeout(resolve, 450));
        throw new Error('SIMULATED_NETWORK_ERROR');
      }

      if (isShopifyConfigured) {
        const discountCodes =
          appliedDiscount?.code &&
          !appliedDiscount.isPreview &&
          discountStatus?.active
            ? [appliedDiscount.code]
            : [];
        const cart = await createShopifyCheckout(
          lines,
          getFulfillmentAttributes(),
          discountCodes,
        );
        if (cart?.checkoutUrl) {
          window.location.href = cart.checkoutUrl;
          return;
        }
      }

      await new Promise((resolve) => setTimeout(resolve, 350));
      const created = savePreviewOrder({
        lines,
        cost,
        fulfillment,
        slotLabel: activeSlotLabel,
        appliedDiscount: discountStatus?.active ? appliedDiscount : null,
      });
      setPreviewOrderNumber(created.orderNumber);
      setPreviewing(true);
    } catch {
      setCheckoutError(t('states.checkoutNetworkError'));
      toast.error(t('checkoutError'));
    } finally {
      setCheckingOut(false);
      checkoutLockRef.current = false;
    }
  };

  const handleRemoveUnavailable = () => {
    unavailableLineIds.forEach((id) => removeLine(id));
  };

  return (
    <main className="py-10 md:py-14 lg:py-16">
      <div className="page-container">
        <div className="mb-8">
          <Link
            to="/#collection"
            className="inline-flex items-center gap-1.5 text-[12px] font-medium uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
            {t('browse')}
          </Link>
        </div>

        <div className="mb-8 flex items-baseline gap-3 border-b border-border pb-5">
          <h1 className="font-serif text-[32px] font-normal leading-tight tracking-[-0.01em] text-foreground md:text-[38px]">
            {t('yourBag')}
          </h1>
          {totalQuantity > 0 && (
            <span className="font-sans text-[15px] tabular-nums text-muted-foreground">
              ({totalQuantity})
            </span>
          )}
        </div>

        {previewing ? (
          <div className="mx-auto max-w-[500px]">
            <OrderPreviewPanel
              orderNumber={previewOrderNumber}
              lines={lines}
              products={products}
              cost={cost}
              appliedDiscount={discountStatus?.active ? appliedDiscount : null}
              fulfillment={fulfillment}
              slotLabel={activeSlotLabel}
              onBack={() => setPreviewing(false)}
              onTrack={() =>
                navigate(
                  `/track-order?order=${encodeURIComponent(previewOrderNumber)}`,
                )
              }
            />
          </div>
        ) : lines.length === 0 ? (
          <div className="mx-auto max-w-[520px] py-16 text-center">
            <ShoppingBag
              className="mx-auto h-8 w-8 text-muted-foreground"
              strokeWidth={1.4}
            />
            <h2 className="mt-4 font-serif text-[26px] font-normal text-foreground">
              {t('empty')}
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
              {t('emptyHint')}
            </p>
            <Button asChild variant="outline" className="mt-6">
              <Link to="/#collection">{t('browse')}</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-16">
            {/* Left Column: Free Delivery + Unavailable Alert + Bag Items + Complementary Gifts */}
            <div>
              <div className="border-b border-border">
                <FreeDeliveryIndicator
                  method={fulfillment.method}
                  subtotalAmount={cost.subtotalAmount.amount}
                  currencyCode={currencyCode}
                />
              </div>

              {unavailableLineIds.length > 0 && (
                <div
                  role="alert"
                  className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[#A34B3F]/30 bg-[#A34B3F]/5 px-4 py-3 text-[13px] text-[#8E3C31]"
                >
                  <span className="inline-flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                    <span>{t('states.cartHasUnavailable')}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleRemoveUnavailable}
                    className="font-medium underline underline-offset-4 transition-colors hover:text-foreground cursor-pointer"
                  >
                    {t('states.removeUnavailable')}
                  </button>
                </div>
              )}

              <div className="divide-y divide-border">
                {lines.map((line, index) => (
                  <CartItemRow
                    key={line.id}
                    line={line}
                    products={products}
                    localizedAddons={localizedAddons}
                    unavailable={isLineUnavailable(line, index)}
                    onUpdateQuantity={updateQuantity}
                    onRemoveLine={removeLine}
                    onUpdateCard={updateLineCard}
                  />
                ))}
              </div>

              <ComplementaryGiftsAccordion
                suggestedAddons={suggestedAddons}
                onAddAddon={(addon) =>
                  addLine({ product: addon, variant: addon.variants[0] })
                }
                defaultOpen
              />
            </div>

            {/* Right Sticky Column: Delivery Schedule + Promo Code + Order Summary */}
            <aside className="lg:sticky lg:top-24 lg:border-l lg:border-border lg:pl-12">
              <DeliveryPreferencesAccordion
                fulfillment={fulfillment}
                setFulfillment={setFulfillment}
                defaultOpen
              />

              {/* Promo Code Input */}
              <div className="border-t border-border py-4">
                <form
                  onSubmit={handleApplyPromo}
                  className="flex items-center gap-2 border-b border-border pb-2 focus-within:border-botanical"
                >
                  <Tag
                    className="h-4 w-4 shrink-0 text-muted-foreground"
                    strokeWidth={1.5}
                  />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value);
                      if (promoError) setPromoError(null);
                    }}
                    placeholder={t('states.promoPlaceholder')}
                    aria-label={t('states.promoPlaceholder')}
                    className="w-full min-w-0 bg-transparent py-1 text-[14px] uppercase tracking-[0.04em] text-foreground placeholder:normal-case placeholder:tracking-normal placeholder:text-muted-foreground focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={promoApplying || !promoInput.trim()}
                    className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 text-[12px] font-medium uppercase tracking-[0.12em] text-botanical transition-colors hover:text-terracotta disabled:opacity-40 cursor-pointer"
                  >
                    {promoApplying && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    <span>{t('states.applyPromo')}</span>
                  </button>
                </form>

                {promoError && (
                  <p role="alert" className="mt-2 text-[12px] text-[#8E3C31]">
                    {promoError}
                  </p>
                )}

                {appliedDiscount && !discountStatus?.active && (
                  <div
                    role="status"
                    className="mt-2.5 flex items-start justify-between gap-2 rounded-[6px] bg-secondary/70 px-3 py-2 text-[12px] text-muted-foreground"
                  >
                    <span>
                      <strong className="font-medium text-foreground">
                        {appliedDiscount.code}:
                      </strong>{' '}
                      {discountStatus?.reason === 'MIN_NOT_MET'
                        ? t('states.couponMinNotMet', {
                            amount: formatMoney({
                              amount: discountStatus.remainingAmount,
                              currencyCode,
                            }),
                          })
                        : t('states.couponIneligible')}
                    </span>
                    <button
                      type="button"
                      onClick={removeDiscount}
                      aria-label={t('welcomeGift.removeDiscount')}
                      className="grid h-5 w-5 shrink-0 place-items-center text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>

              <div className="border-t border-border pt-5">
                <div className="space-y-2 text-[14px] text-muted-foreground">
                  <div className="flex justify-between">
                    <span>{t('subtotal')}</span>
                    <span className="tabular-nums">
                      {formatMoney(cost.subtotalAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t('wrapCard')}</span>
                    <span>{t('free')}</span>
                  </div>
                  {appliedDiscount &&
                    Number(cost.discountAmount?.amount || 0) > 0 && (
                      <div className="flex items-center justify-between gap-2 text-olive">
                        <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                          <span className="truncate font-medium tabular-nums">
                            {appliedDiscount.code} (−
                            {appliedDiscount.discountPercent}%)
                          </span>
                          <button
                            type="button"
                            onClick={removeDiscount}
                            aria-label={t('welcomeGift.removeDiscount')}
                            className="grid h-6 w-6 shrink-0 place-items-center rounded text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
                          >
                            <X className="h-3 w-3" strokeWidth={1.6} />
                          </button>
                        </span>
                        <span className="shrink-0 font-medium tabular-nums">
                          −{formatMoney(cost.discountAmount)}
                        </span>
                      </div>
                    )}
                  <div className="flex justify-between">
                    <span>
                      {fulfillment.method === 'pickup'
                        ? t('studioPickup')
                        : t('localDelivery')}
                    </span>
                    <span>
                      {freeDeliveryQualified
                        ? t('free')
                        : t('calculatedAtCheckout')}
                    </span>
                  </div>
                </div>

                <div className="my-5 flex items-baseline justify-between border-t border-border pt-4">
                  <span className="text-[17px] font-medium text-foreground">
                    {t('total')}
                  </span>
                  <span className="text-[22px] font-semibold tabular-nums text-foreground">
                    {formatMoney(cost.totalAmount || cost.subtotalAmount)}
                  </span>
                </div>

                {checkoutError && (
                  <div
                    role="alert"
                    className="mb-3.5 flex items-center justify-between gap-2 rounded-[6px] border border-[#A34B3F]/30 bg-[#A34B3F]/5 px-3 py-2.5 text-[12.5px] text-[#8E3C31]"
                  >
                    <span>{checkoutError}</span>
                    <button
                      type="button"
                      onClick={handleCheckout}
                      className="inline-flex shrink-0 items-center gap-1 font-medium underline underline-offset-4 hover:text-foreground cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      {t('states.tryAgain')}
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  disabled={!canCheckout}
                  onClick={handleCheckout}
                  className="inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-[6px] bg-botanical text-[14px] font-medium tracking-[0.04em] text-background transition-colors duration-150 hover:bg-botanical/90 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  {checkingOut && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>
                    {isShopifyConfigured
                      ? checkingOut
                        ? t('preparing')
                        : t('checkout')
                      : checkingOut
                        ? t('states.preparingPreview')
                        : t('preview')}
                  </span>
                </button>

                <p className="mt-3 text-center text-[12px] text-muted-foreground">
                  {isShopifyConfigured ? t('powered') : t('previewOnly')}
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
