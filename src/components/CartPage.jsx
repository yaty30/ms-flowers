import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ShoppingBag, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart, TIME_SLOTS } from '@/context/CartContext';
import { ADD_ONS, localizeAddon } from '@/data/addons';
import { savePreviewOrder } from '@/data/orders';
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
 * Greeting card editing, complementary gifts, single order delivery date & time window,
 * discount breakdown, and Shopify checkout (or preview order generation).
 */
export default function CartPage({ products }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const {
    lines,
    totalQuantity,
    currencyCode,
    cost,
    appliedDiscount,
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

  const activeSlotLabel =
    TIME_SLOTS.find((s) => s.id === fulfillment.timeSlot)?.label ||
    fulfillment.timeSlot;

  const subtotalNum = Number(cost.subtotalAmount.amount || 0);
  const freeDeliveryQualified =
    fulfillment.method === 'pickup' || subtotalNum >= FREE_DELIVERY_THRESHOLD;

  const handleCheckout = async () => {
    if (isShopifyConfigured) {
      try {
        setCheckingOut(true);
        const discountCodes =
          appliedDiscount?.code && !appliedDiscount.isPreview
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
      } catch {
        toast.error(t('checkoutError'));
      } finally {
        setCheckingOut(false);
      }
      return;
    }

    const created = savePreviewOrder({
      lines,
      cost,
      fulfillment,
      slotLabel: activeSlotLabel,
      appliedDiscount,
    });
    setPreviewOrderNumber(created.orderNumber);
    setPreviewing(true);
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
          <div className="mx-auto max-w-[480px]">
            <OrderPreviewPanel
              orderNumber={previewOrderNumber}
              cost={cost}
              appliedDiscount={appliedDiscount}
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
            {/* Left Column: Free Delivery + Bag Items + Complementary Gifts */}
            <div>
              <div className="border-b border-border">
                <FreeDeliveryIndicator
                  method={fulfillment.method}
                  subtotalAmount={cost.subtotalAmount.amount}
                  currencyCode={currencyCode}
                />
              </div>

              <div className="divide-y divide-border">
                {lines.map((line) => (
                  <CartItemRow
                    key={line.id}
                    line={line}
                    products={products}
                    localizedAddons={localizedAddons}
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

            {/* Right Sticky Column: Single Order Delivery Schedule + Order Summary */}
            <aside className="lg:sticky lg:top-24 lg:border-l lg:border-border lg:pl-12">
              <DeliveryPreferencesAccordion
                fulfillment={fulfillment}
                setFulfillment={setFulfillment}
                defaultOpen
              />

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

                <button
                  type="button"
                  disabled={checkingOut}
                  onClick={handleCheckout}
                  className="h-[52px] w-full rounded-[6px] bg-botanical text-[14px] font-medium tracking-[0.04em] text-background transition-colors duration-150 hover:bg-botanical/90 disabled:opacity-60 cursor-pointer"
                >
                  {isShopifyConfigured
                    ? checkingOut
                      ? t('preparing')
                      : t('checkout')
                    : t('preview')}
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
