import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import React, { useMemo, useState } from 'react';
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  Eye,
  ExternalLink,
  Truck,
  Store,
  Calendar,
  Clock,
  Sparkles,
  Mail,
  Flame,
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useCart, TIME_SLOTS } from '@/context/CartContext';
import { ADD_ONS, localizeAddon } from '@/data/addons';
import { savePreviewOrder } from '@/data/orders';
import {
  formatMoney,
  isShopifyConfigured,
  createShopifyCheckout,
} from '@/lib/commerce';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

function AddonIcon({ icon, className }) {
  if (icon === 'card') return <Mail className={className} />;
  if (icon === 'candle') return <Flame className={className} />;
  return <Sparkles className={className} />;
}

export default function CartDrawer({ products }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const {
    lines,
    cost,
    fulfillment,
    setFulfillment,
    getFulfillmentAttributes,
    minDate,
    isOpen,
    setIsOpen,
    closeCart,
    addLine,
    updateQuantity,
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

  React.useLayoutEffect(() => {
    if (isOpen) {
      setPreviewing(false);
      toast.dismiss();
    }
  }, [isOpen]);

  const handleCheckout = async () => {
    if (isShopifyConfigured) {
      try {
        setCheckingOut(true);
        const cart = await createShopifyCheckout(
          lines,
          getFulfillmentAttributes(),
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
    });
    setPreviewOrderNumber(created.orderNumber);
    setPreviewing(true);
  };

  const activeSlotLabel =
    TIME_SLOTS.find((s) => s.id === fulfillment.timeSlot)?.label ||
    fulfillment.timeSlot;

  const FREE_DELIVERY_THRESHOLD = 150;
  const subtotalNum = Number(cost.subtotalAmount.amount || 0);
  const remainingForFreeDelivery = Math.max(
    0,
    FREE_DELIVERY_THRESHOLD - subtotalNum,
  );
  const deliveryProgressPct = Math.min(
    100,
    Math.round((subtotalNum / FREE_DELIVERY_THRESHOLD) * 100),
  );

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle className="font-serif text-2xl font-semibold">
            {t('yourBag')}
          </SheetTitle>
          <SheetDescription className="sr-only">{t('review')}</SheetDescription>
        </SheetHeader>

        {!previewing && lines.length > 0 && (
          <div className="border-b border-border/80 bg-background px-5 py-3">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-foreground">
                {fulfillment.method === 'pickup'
                  ? t('pickupAlwaysFree')
                  : remainingForFreeDelivery === 0
                    ? t('freeDeliveryUnlocked')
                    : t('freeDeliveryAway', {
                        amount: formatMoney(remainingForFreeDelivery),
                      })}
              </span>
              <span className="text-[11px] font-semibold tabular-nums text-terracotta">
                {fulfillment.method === 'pickup'
                  ? '100%'
                  : `${deliveryProgressPct}%`}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-terracotta transition-all duration-300"
                style={{
                  width: `${fulfillment.method === 'pickup' ? 100 : deliveryProgressPct}%`,
                }}
              />
            </div>
          </div>
        )}

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
          {previewing ? (
            <div className="rounded-2xl bg-accent p-6 text-center">
              <Eye className="mx-auto h-10 w-10 text-[#5c715e]" />
              <h3 className="mt-3 font-serif text-2xl font-semibold">
                {t('orderPreview')}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {t('estimate')}{' '}
                <strong className="text-foreground">
                  {formatMoney(cost.subtotalAmount)}
                </strong>
              </p>
              <div className="mt-3 rounded-xl bg-card/80 p-3 text-left text-xs text-muted-foreground">
                {previewOrderNumber && (
                  <div className="flex justify-between py-0.5">
                    <span>{t('tracking.orderNumberLabel')}</span>
                    <strong className="text-foreground">{previewOrderNumber}</strong>
                  </div>
                )}
                <div className="flex justify-between py-0.5">
                  <span>{t('fulfillmentLabel')}</span>
                  <strong className="text-foreground">
                    {fulfillment.method === 'pickup'
                      ? t('studioPickup')
                      : t('localDelivery')}
                  </strong>
                </div>
                <div className="flex justify-between py-0.5">
                  <span>{t('deliveryDate')}</span>
                  <strong className="text-foreground">{fulfillment.date}</strong>
                </div>
                <div className="flex justify-between py-0.5">
                  <span>{t('timeWindow')}</span>
                  <strong className="text-foreground">{activeSlotLabel}</strong>
                </div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                {t('disclaimer')}
              </p>
              <div className="mt-5 flex flex-col gap-2">
                {previewOrderNumber && (
                  <Button
                    onClick={() => {
                      closeCart();
                      navigate(
                        `/track-order?order=${encodeURIComponent(previewOrderNumber)}`,
                      );
                    }}
                  >
                    {t('tracking.trackPreviewButton')}
                  </Button>
                )}
                <Button variant="outline" onClick={() => setPreviewing(false)}>
                  {t('backBag')}
                </Button>
              </div>
            </div>
          ) : lines.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-border bg-background px-5 py-12 text-center">
              <ShoppingBag className="mx-auto h-8 w-8 text-muted-foreground" />
              <h3 className="mt-3 font-serif text-2xl font-semibold">
                {t('empty')}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {t('emptyHint')}
              </p>
              <Button
                variant="outline"
                className="mt-5"
                onClick={() => {
                  closeCart();
                  navigate('/#collection');
                }}
              >
                {t('browse')}
              </Button>
            </div>
          ) : (
            <>
              {lines.map((line) => {
                const matchedAddon = localizedAddons.find(
                  (a) => a.id === line.product.id,
                );
                const product =
                  matchedAddon ||
                  products.find((item) => item.id === line.product.id) ||
                  line.product;
                const variant =
                  product.variants?.find(
                    (item) => item.id === line.variant.id,
                  ) || line.variant;
                const giftNoteAttr = line.attributes?.find(
                  (a) => a.key === 'Gift Note',
                );
                const cardOptionAttr = line.attributes?.find(
                  (a) => a.key === 'Card Option',
                );
                const cardToAttr = line.attributes?.find(
                  (a) => a.key === 'To',
                );
                const cardFromAttr = line.attributes?.find(
                  (a) => a.key === 'From',
                );
                const lineTotal =
                  Number(line.variant.price.amount) * line.quantity;

                return (
                  <div
                    key={line.id}
                    className="grid grid-cols-[76px_1fr] gap-3.5 border-b border-border pb-4"
                  >
                    {product.featuredImage?.url ? (
                      <img
                        src={product.featuredImage.url}
                        alt={product.title}
                        className="h-[98px] w-[76px] rounded-xl bg-studio object-cover"
                      />
                    ) : (
                      <div className="grid h-[76px] w-[76px] place-items-center rounded-xl bg-accent text-[#5c715e]">
                        <AddonIcon icon={product.icon} className="h-6 w-6" />
                      </div>
                    )}

                    <div className="flex flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-serif text-xl font-semibold leading-tight">
                            {product.title}
                          </div>
                          <div className="mt-0.5 text-xs text-muted-foreground">
                            {variant.title} · {formatMoney(line.variant.price)}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeLine(line.id)}
                          aria-label={t('remove', { name: product.title })}
                          className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {(giftNoteAttr?.value ||
                        cardToAttr?.value ||
                        cardFromAttr?.value ||
                        cardOptionAttr?.value === 'Blank Card') && (
                        <div className="mt-2 space-y-0.5 rounded-lg bg-background px-2.5 py-1.5 text-xs text-muted-foreground">
                          {cardOptionAttr?.value === 'Blank Card' ? (
                            <span className="italic">{t('cardBlank')}</span>
                          ) : (
                            <>
                              {cardToAttr?.value && (
                                <div>
                                  <strong>{t('cardTo')}:</strong>{' '}
                                  {cardToAttr.value}
                                </div>
                              )}
                              {giftNoteAttr?.value && (
                                <div className="italic">
                                  “{giftNoteAttr.value}”
                                </div>
                              )}
                              {cardFromAttr?.value && (
                                <div>
                                  <strong>{t('cardFrom')}:</strong>{' '}
                                  {cardFromAttr.value}
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      )}

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center overflow-hidden rounded-full border border-border">
                          <button
                            type="button"
                            onClick={() => updateQuantity(line.id, -1)}
                            aria-label={t('decrease')}
                            className="grid h-8 w-8 place-items-center hover:bg-secondary cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[26px] text-center text-xs font-semibold">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(line.id, 1)}
                            aria-label={t('increase')}
                            className="grid h-8 w-8 place-items-center hover:bg-secondary cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <strong className="text-sm font-bold">
                          {formatMoney({
                            amount: lineTotal,
                            currencyCode: line.variant.price.currencyCode,
                          })}
                        </strong>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Add-Ons Upsell Strip */}
              {suggestedAddons.length > 0 && (
                <div className="rounded-2xl border border-border bg-background/70 p-3.5">
                  <div className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.09em] text-muted-foreground">
                    {t('completeGift')}
                  </div>
                  <div className="flex flex-col gap-2">
                    {suggestedAddons.map((addon) => (
                      <div
                        key={addon.id}
                        className="flex items-center justify-between gap-2.5 rounded-xl border border-border bg-card px-3 py-2"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent text-[#5c715e]">
                            <AddonIcon icon={addon.icon} className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-xs font-semibold">
                              {addon.title}
                            </div>
                            <div className="text-[11px] text-muted-foreground">
                              +{formatMoney(addon.variants[0].price)}
                            </div>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 shrink-0 px-3 text-xs"
                          onClick={() =>
                            addLine({
                              product: addon,
                              variant: addon.variants[0],
                            })
                          }
                        >
                          <Plus className="h-3.5 w-3.5" /> {t('addShort')}
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Delivery / Pickup Date & Time Selector */}
              <div className="rounded-2xl border border-border bg-background/70 p-3.5">
                <div className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.09em] text-muted-foreground">
                  {t('deliverySchedule')}
                </div>

                <div
                  className="mb-3 grid grid-cols-2 gap-1.5 rounded-full border border-border bg-card p-1"
                  role="group"
                  aria-label={t('fulfillmentLabel')}
                >
                  <button
                    type="button"
                    aria-pressed={fulfillment.method === 'delivery'}
                    onClick={() => setFulfillment({ method: 'delivery' })}
                    className={cn(
                      'inline-flex h-8 items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer',
                      fulfillment.method === 'delivery'
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <Truck className="h-3.5 w-3.5" /> {t('localDelivery')}
                  </button>
                  <button
                    type="button"
                    aria-pressed={fulfillment.method === 'pickup'}
                    onClick={() => setFulfillment({ method: 'pickup' })}
                    className={cn(
                      'inline-flex h-8 items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer',
                      fulfillment.method === 'pickup'
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <Store className="h-3.5 w-3.5" /> {t('studioPickup')}
                  </button>
                </div>

                <div className="mb-2.5">
                  <label
                    htmlFor="fulfillment-date"
                    className="mb-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
                  >
                    <Calendar className="h-3.5 w-3.5" /> {t('deliveryDate')}
                  </label>
                  <input
                    id="fulfillment-date"
                    type="date"
                    min={minDate}
                    value={fulfillment.date}
                    onChange={(e) => setFulfillment({ date: e.target.value })}
                    className="h-9 w-full rounded-xl border border-input bg-card px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" /> {t('timeWindow')}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {TIME_SLOTS.map((slot) => {
                      const active = fulfillment.timeSlot === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setFulfillment({ timeSlot: slot.id })}
                          className={cn(
                            'h-8 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer',
                            active
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-card text-muted-foreground hover:text-foreground',
                          )}
                        >
                          {slot.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <p className="mt-2 text-[11px] text-muted-foreground">
                  {t('sameDayNote')}
                </p>
              </div>
            </>
          )}
        </div>

        {!previewing && lines.length > 0 && (
          <div className="border-t border-border bg-background p-5">
            <div className="mb-2 flex justify-between text-sm text-muted-foreground">
              <span>{t('wrapCard')}</span>
              <span>{t('free')}</span>
            </div>
            <Separator className="my-3" />
            <div className="mb-4 flex justify-between text-base font-bold">
              <span>{t('total')}</span>
              <span>{formatMoney(cost.subtotalAmount)}</span>
            </div>

            <Button
              size="lg"
              className="w-full"
              disabled={checkingOut}
              onClick={handleCheckout}
            >
              {isShopifyConfigured ? (
                <>
                  <ExternalLink className="h-4 w-4" />
                  {checkingOut ? t('preparing') : t('checkout')}
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4" /> {t('preview')}
                </>
              )}
            </Button>

            <p className="mt-2.5 text-center text-xs text-muted-foreground">
              {isShopifyConfigured ? t('powered') : t('previewOnly')}
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
