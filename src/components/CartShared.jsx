import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Check,
  ChevronRight,
  Flame,
  Mail,
  Minus,
  Pencil,
  Plus,
  Sparkles,
  Store,
  Trash2,
  Truck,
} from 'lucide-react';
import { TIME_SLOTS } from '@/context/CartContext';
import { useDevScenarios } from '@/context/DevScenarioContext';
import { STORE_CONFIG } from '@/config/store';
import { DeliveryDatePicker } from '@/components/ui/date-picker';
import {
  findNextAvailableDeliveryDate,
  formatDeliveryDate,
  getDeliveryDateStatus,
  getTimeSlotStatus,
} from '@/lib/deliveryDates';
import { formatMoney } from '@/lib/commerce';
import { cn } from '@/lib/utils';

export const FREE_DELIVERY_THRESHOLD = STORE_CONFIG.freeDeliveryThreshold;

export function formatLocalizedDate(isoDate, lang) {
  return formatDeliveryDate(isoDate, lang);
}

export function AddonIcon({ icon, className }) {
  if (icon === 'card') return <Mail className={className} strokeWidth={1.4} />;
  if (icon === 'candle') return <Flame className={className} strokeWidth={1.4} />;
  return <Sparkles className={className} strokeWidth={1.4} />;
}

export function FreeDeliveryIndicator({ method, subtotalAmount, currencyCode }) {
  const { t } = useTranslation();
  const subtotalNum = Number(subtotalAmount || 0);
  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotalNum);
  const progressPct = Math.min(
    100,
    Math.round((subtotalNum / FREE_DELIVERY_THRESHOLD) * 100),
  );
  const qualified = method === 'pickup' || remaining === 0;

  if (qualified) {
    return (
      <div className="flex items-center gap-2 py-3 text-[13px] text-foreground">
        <Check className="h-4 w-4 shrink-0 text-olive" strokeWidth={1.8} />
        <span>
          {method === 'pickup'
            ? t('pickupAlwaysFree')
            : t('freeDeliveryQualified')}
        </span>
      </div>
    );
  }

  return (
    <div className="py-3">
      <div className="mb-2 text-[13px] text-muted-foreground">
        {t('freeDeliveryAway', {
          amount: formatMoney({
            amount: remaining,
            currencyCode: currencyCode || STORE_CONFIG.defaultCurrency,
          }),
        })}
      </div>
      <div className="h-[2px] w-full overflow-hidden bg-border">
        <div
          className="h-full bg-olive transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </div>
  );
}

export function CartItemRow({
  line,
  products,
  localizedAddons,
  onUpdateQuantity,
  onRemoveLine,
  onUpdateCard,
  unavailable = false,
}) {
  const { t } = useTranslation();
  const matchedAddon = localizedAddons.find((a) => a.id === line.product.id);
  const product =
    matchedAddon ||
    products.find((item) => item.id === line.product.id) ||
    line.product;
  const variant =
    product.variants?.find((item) => item.id === line.variant.id) ||
    line.variant;

  const giftNoteAttr = line.attributes?.find((a) => a.key === 'Gift Note');
  const cardOptionAttr = line.attributes?.find((a) => a.key === 'Card Option');
  const cardToAttr = line.attributes?.find((a) => a.key === 'To');
  const cardFromAttr = line.attributes?.find((a) => a.key === 'From');

  const hasCard = Boolean(
    giftNoteAttr?.value ||
      cardToAttr?.value ||
      cardFromAttr?.value ||
      cardOptionAttr?.value === 'Blank Card',
  );

  const [editingCard, setEditingCard] = useState(false);
  const [draftTo, setDraftTo] = useState(cardToAttr?.value || '');
  const [draftFrom, setDraftFrom] = useState(cardFromAttr?.value || '');
  const [draftNote, setDraftNote] = useState(giftNoteAttr?.value || '');

  const lineTotal = Number(line.variant.price.amount) * line.quantity;

  const openEditor = () => {
    setDraftTo(cardToAttr?.value || '');
    setDraftFrom(cardFromAttr?.value || '');
    setDraftNote(giftNoteAttr?.value || '');
    setEditingCard(true);
  };

  const handleSaveCard = (e) => {
    e.preventDefault();
    const hasText = draftTo.trim() || draftFrom.trim() || draftNote.trim();
    onUpdateCard?.(line.id, {
      cardOption: hasText ? 'print' : 'none',
      cardTo: draftTo,
      cardFrom: draftFrom,
      giftNote: draftNote,
    });
    setEditingCard(false);
  };

  return (
    <div className="py-4 sm:py-5">
      <div className="grid grid-cols-[78px_minmax(0,1fr)] gap-4 sm:grid-cols-[82px_minmax(0,1fr)]">
        {/* Left: Product Photograph */}
        {product.featuredImage?.url ? (
          <img
            src={product.featuredImage.url}
            alt={product.title}
            className="aspect-[3/4] w-[78px] rounded-[6px] bg-studio object-contain sm:w-[82px]"
          />
        ) : (
          <div className="grid aspect-[3/4] w-[78px] place-items-center rounded-[6px] bg-secondary text-botanical sm:w-[82px]">
            <AddonIcon icon={product.icon} className="h-5 w-5" />
          </div>
        )}

        {/* Centre + Right Columns */}
        <div className="flex min-w-0 flex-col justify-between">
          <div>
            {/* Top row: Title + Trash icon */}
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="font-serif text-[18px] font-medium leading-snug text-foreground">
                  {product.title}
                </div>
                <div className="mt-0.5 text-[13px] tabular-nums text-muted-foreground">
                  {variant.title} · {formatMoney(line.variant.price)}
                </div>
                {unavailable && (
                  <div className="mt-1 text-[12px] font-medium text-[#8E3C31]">
                    {t('states.cartItemUnavailable')}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onRemoveLine(line.id)}
                aria-label={t('remove', { name: product.title })}
                className="-mr-2 -mt-1.5 grid h-11 w-11 shrink-0 place-items-center rounded-md text-muted-foreground/80 transition-colors duration-150 hover:text-foreground cursor-pointer"
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.4} />
              </button>
            </div>

            {/* Inline Personalised Greeting Card Summary */}
            {hasCard && !editingCard && (
              <div className="mt-2 flex items-start gap-1.5 text-[12px] leading-[1.55] text-muted-foreground">
                <Mail
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/80"
                  strokeWidth={1.5}
                />
                <span className="line-clamp-2 min-w-0 flex-1">
                  {cardOptionAttr?.value === 'Blank Card' ? (
                    <span className="italic">{t('cardBlank')}</span>
                  ) : (
                    <>
                      {cardToAttr?.value && <span>{cardToAttr.value}</span>}
                      {cardToAttr?.value && giftNoteAttr?.value && (
                        <span> · </span>
                      )}
                      {giftNoteAttr?.value && (
                        <span className="italic">{giftNoteAttr.value}</span>
                      )}
                      {cardFromAttr?.value && (
                        <span> — {cardFromAttr.value}</span>
                      )}
                    </>
                  )}
                </span>
                {onUpdateCard && (
                  <button
                    type="button"
                    onClick={openEditor}
                    aria-label={t('editCard')}
                    title={t('editCard')}
                    className="-mr-1 -mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded text-muted-foreground transition-colors duration-150 hover:text-foreground cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                )}
              </div>
            )}

            {/* Inline Greeting Card Editor (available on /cart) */}
            {editingCard && (
              <form
                onSubmit={handleSaveCard}
                className="mt-2.5 space-y-2 border-t border-border/80 pt-2.5 text-xs"
              >
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={draftTo}
                    onChange={(e) => setDraftTo(e.target.value)}
                    placeholder={t('cardTo')}
                    aria-label={t('cardTo')}
                    className="h-9 border-b border-border bg-transparent px-1 text-xs text-foreground placeholder:text-muted-foreground focus:border-botanical focus:outline-none"
                  />
                  <input
                    type="text"
                    value={draftFrom}
                    onChange={(e) => setDraftFrom(e.target.value)}
                    placeholder={t('cardFrom')}
                    aria-label={t('cardFrom')}
                    className="h-9 border-b border-border bg-transparent px-1 text-xs text-foreground placeholder:text-muted-foreground focus:border-botanical focus:outline-none"
                  />
                </div>
                <textarea
                  rows={2}
                  maxLength={150}
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  placeholder={t('message')}
                  aria-label={t('cardMessage')}
                  className="w-full resize-none border-b border-border bg-transparent px-1 py-1 text-xs text-foreground placeholder:text-muted-foreground focus:border-botanical focus:outline-none"
                />
                <div className="flex items-center justify-end gap-3 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setEditingCard(false)}
                    className="min-h-[34px] px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    type="submit"
                    className="min-h-[34px] px-2.5 py-1 text-xs font-medium text-botanical transition-colors hover:text-foreground cursor-pointer"
                  >
                    {t('saveCard')}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Bottom row: Borderless Quantity Controls + Line Total */}
          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="-ml-2 inline-flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => onUpdateQuantity(line.id, -1)}
                aria-label={t('decrease')}
                className="grid h-10 w-10 place-items-center rounded-md text-foreground/80 transition-colors duration-150 hover:bg-secondary/80 hover:text-foreground active:bg-secondary cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" strokeWidth={1.6} />
              </button>
              <span className="min-w-[24px] text-center text-[14px] font-medium tabular-nums text-foreground">
                {line.quantity}
              </span>
              <button
                type="button"
                onClick={() => onUpdateQuantity(line.id, 1)}
                aria-label={t('increase')}
                className="grid h-10 w-10 place-items-center rounded-md text-foreground/80 transition-colors duration-150 hover:bg-secondary/80 hover:text-foreground active:bg-secondary cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
              </button>
            </div>

            <span className="text-[15px] font-medium tabular-nums text-foreground">
              {formatMoney({
                amount: lineTotal,
                currencyCode: line.variant.price.currencyCode,
              })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ComplementaryGiftsAccordion({
  suggestedAddons,
  onAddAddon,
  defaultOpen = false,
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(defaultOpen);

  if (suggestedAddons.length === 0) return null;

  return (
    <div className="border-t border-border">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-[50px] w-full items-center justify-between py-3 text-left text-[14px] font-medium text-foreground transition-colors duration-150 hover:text-terracotta cursor-pointer"
      >
        <span>{t('completeGift')}</span>
        <span className="grid h-8 w-8 place-items-center text-muted-foreground">
          {open ? (
            <Minus className="h-4 w-4" strokeWidth={1.5} />
          ) : (
            <Plus className="h-4 w-4" strokeWidth={1.5} />
          )}
        </span>
      </button>

      <div
        inert={!open || undefined}
        aria-hidden={!open}
        className={cn(
          'grid transition-[grid-template-rows] duration-200 ease-out',
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div className="overflow-hidden">
          <div className="divide-y divide-border/70 pb-3">
            {suggestedAddons.map((addon) => (
              <div
                key={addon.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {addon.featuredImage?.url ? (
                    <img
                      src={addon.featuredImage.url}
                      alt={addon.title}
                      className="h-12 w-12 shrink-0 rounded-[6px] border border-border/60 bg-studio object-cover"
                    />
                  ) : (
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[6px] bg-secondary/80 text-botanical">
                      <AddonIcon icon={addon.icon} className="h-4 w-4" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <div className="truncate text-[14px] text-foreground">
                      {addon.title}
                    </div>
                    <div className="text-[12px] tabular-nums text-muted-foreground">
                      +{formatMoney(addon.variants[0].price)}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onAddAddon(addon)}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1 px-2.5 text-[13px] font-medium text-botanical transition-colors duration-150 hover:text-terracotta cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>{t('addShort')}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function DeliveryPreferencesAccordion({
  fulfillment,
  setFulfillment,
  defaultOpen,
}) {
  const { t, i18n } = useTranslation();
  const { scenarios } = useDevScenarios();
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
  const isDateUnavailable = dateStatus !== 'available';
  const isSlotUnavailable = slotStatus !== 'available';
  const suggestedDate = isDateUnavailable
    ? findNextAvailableDeliveryDate(
        fulfillment.date,
        fulfillment.method,
        scenarios.delivery,
        new Date(),
        fulfillment.date,
      )
    : null;

  const isComplete = Boolean(
    fulfillment.method &&
      fulfillment.date &&
      fulfillment.timeSlot &&
      !isDateUnavailable &&
      !isSlotUnavailable,
  );
  const [open, setOpen] = useState(
    defaultOpen !== undefined ? defaultOpen : !isComplete,
  );

  const formattedDate = formatLocalizedDate(fulfillment.date, i18n.language);

  return (
    <div className="border-t border-border">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-[50px] w-full items-center justify-between gap-3 py-3 text-left transition-colors duration-150 hover:text-terracotta cursor-pointer"
      >
        <div className="flex min-w-0 items-center gap-2.5 text-[14px] text-foreground">
          {fulfillment.method === 'pickup' ? (
            <Store className="h-4 w-4 shrink-0 text-botanical" strokeWidth={1.5} />
          ) : (
            <Truck className="h-4 w-4 shrink-0 text-botanical" strokeWidth={1.5} />
          )}
          <span className="font-medium">
            {fulfillment.method === 'pickup'
              ? t('studioPickup')
              : t('localDelivery')}
          </span>
          {formattedDate && (
            <span
              className={cn(
                'truncate text-[13px] tabular-nums',
                isDateUnavailable || isSlotUnavailable
                  ? 'text-[#8E3C31]'
                  : 'text-muted-foreground',
              )}
            >
              {formattedDate}
            </span>
          )}
        </div>
        <ChevronRight
          className={cn(
            'h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200',
            open && 'rotate-90',
          )}
          strokeWidth={1.5}
        />
      </button>

      <div
        inert={!open || undefined}
        aria-hidden={!open}
        className={cn(
          'grid transition-[grid-template-rows] duration-200 ease-out',
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div className="overflow-hidden">
          <div className="space-y-4 pb-4 pt-1">
            {/* Delivery vs Studio Pickup underline tabs */}
            <div
              className="grid grid-cols-2 border-b border-border"
              role="group"
              aria-label={t('fulfillmentLabel')}
            >
              <button
                type="button"
                aria-pressed={fulfillment.method === 'delivery'}
                onClick={() => setFulfillment({ method: 'delivery' })}
                className={cn(
                  '-mb-px inline-flex h-11 items-center justify-center gap-1.5 border-b-2 text-[13px] font-medium transition-colors duration-150 cursor-pointer',
                  fulfillment.method === 'delivery'
                    ? 'border-botanical text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground',
                )}
              >
                <Truck className="h-3.5 w-3.5" strokeWidth={1.5} />
                {t('localDelivery')}
              </button>
              <button
                type="button"
                aria-pressed={fulfillment.method === 'pickup'}
                onClick={() => setFulfillment({ method: 'pickup' })}
                className={cn(
                  '-mb-px inline-flex h-11 items-center justify-center gap-1.5 border-b-2 text-[13px] font-medium transition-colors duration-150 cursor-pointer',
                  fulfillment.method === 'pickup'
                    ? 'border-botanical text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground',
                )}
              >
                <Store className="h-3.5 w-3.5" strokeWidth={1.5} />
                {t('studioPickup')}
              </button>
            </div>

            {/* Single Order Delivery Date Picker (4–30 days ahead) */}
            <div>
              <label
                htmlFor="fulfillment-date"
                className="mb-1.5 block text-[12px] font-medium text-muted-foreground"
              >
                {t('orderDeliveryDate')}
              </label>
              <DeliveryDatePicker
                id="fulfillment-date"
                value={fulfillment.date}
                method={fulfillment.method}
                hasError={isDateUnavailable}
                onChange={(nextDate) => setFulfillment({ date: nextDate })}
              />
              {isDateUnavailable && (
                <div
                  role="alert"
                  className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[#A34B3F]/30 bg-[#A34B3F]/5 px-3 py-2 text-[12px] text-[#8E3C31]"
                >
                  <span>
                    {dateStatus === 'closed'
                      ? t('states.dateClosed')
                      : t('states.dateFullyBooked')}
                  </span>
                  {suggestedDate && (
                    <button
                      type="button"
                      onClick={() => setFulfillment({ date: suggestedDate })}
                      className="font-medium underline underline-offset-4 transition-colors hover:text-foreground cursor-pointer"
                    >
                      {t('states.useNextAvailable', {
                        date: formatLocalizedDate(suggestedDate, i18n.language),
                      })}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Time Slots */}
            <div>
              <div className="mb-1.5 text-[12px] font-medium text-muted-foreground">
                {t('timeWindow')}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {TIME_SLOTS.map((slot) => {
                  const active = fulfillment.timeSlot === slot.id;
                  const full =
                    getTimeSlotStatus(
                      fulfillment.date,
                      slot.id,
                      fulfillment.method,
                      scenarios.delivery,
                    ) === 'full';
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={full}
                      aria-pressed={active}
                      onClick={() => setFulfillment({ timeSlot: slot.id })}
                      className={cn(
                        'flex min-h-[42px] flex-col items-center justify-center rounded-[6px] border px-1 text-[11.5px] font-medium tabular-nums transition-colors duration-150',
                        full
                          ? 'border-border/70 bg-secondary/45 text-muted-foreground/60 cursor-not-allowed'
                          : active
                            ? 'border-botanical bg-botanical text-background cursor-pointer'
                            : 'border-border bg-transparent text-muted-foreground hover:border-foreground/30 hover:text-foreground cursor-pointer',
                      )}
                    >
                      <span>{slot.label}</span>
                      {full && (
                        <span className="text-[10px] font-normal">
                          {t('states.slotFull')}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              {isSlotUnavailable && (
                <p role="alert" className="mt-2 text-[12px] text-[#8E3C31]">
                  {t('states.selectAvailableSlot')}
                </p>
              )}
            </div>

            <p className="text-[12px] leading-relaxed text-muted-foreground">
              {t('deliveryLeadTimeNote')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OrderPreviewPanel({
  orderNumber,
  lines = [],
  products = [],
  cost,
  appliedDiscount,
  fulfillment,
  slotLabel,
  onBack,
  onTrack,
}) {
  const { t, i18n } = useTranslation();
  const hasDiscount = Number(cost.discountAmount?.amount || 0) > 0;

  return (
    <div className="py-6 text-center">
      <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-secondary text-botanical">
        <Check className="h-5 w-5" strokeWidth={1.6} />
      </div>
      <div className="mt-3 inline-flex items-center rounded-full border border-border bg-secondary/70 px-3 py-0.5 text-[11px] font-medium text-muted-foreground">
        {t('states.demoOrderBadge')}
      </div>
      <h3 className="mt-2.5 font-serif text-[26px] font-normal text-foreground">
        {t('orderPreview')}
      </h3>
      <p className="mt-1.5 text-[14px] text-muted-foreground">
        {t('estimate')}{' '}
        <span className="font-semibold tabular-nums text-foreground">
          {formatMoney(cost.totalAmount || cost.subtotalAmount)}
        </span>
      </p>

      {/* Itemised Bouquets & Gift Messages */}
      {lines.length > 0 && (
        <div className="mt-5 divide-y divide-border/70 border-t border-border text-left">
          {lines.map((line) => {
            const matched = products.find((p) => p.id === line.product.id);
            const title = matched?.title || line.product.title;
            const note = line.attributes?.find((a) => a.key === 'Gift Note')?.value;
            const to = line.attributes?.find((a) => a.key === 'To')?.value;
            const from = line.attributes?.find((a) => a.key === 'From')?.value;
            return (
              <div key={line.id} className="py-2.5 text-[13px]">
                <div className="flex justify-between gap-2">
                  <span className="font-medium text-foreground">
                    {title} × {line.quantity}
                  </span>
                  <span className="shrink-0 tabular-nums text-foreground">
                    {formatMoney({
                      amount: Number(line.variant.price.amount) * line.quantity,
                      currencyCode: line.variant.price.currencyCode,
                    })}
                  </span>
                </div>
                {(to || note || from) && (
                  <p className="mt-1 text-[12px] italic text-muted-foreground">
                    {to && `${to} · `}
                    {note}
                    {from && ` — ${from}`}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-3 divide-y divide-border border-y border-border text-left text-[13px]">
        {orderNumber && (
          <div className="flex justify-between py-2.5">
            <span className="text-muted-foreground">
              {t('tracking.orderNumberLabel')}
            </span>
            <span className="font-sans font-semibold tracking-[0.04em] tabular-nums text-foreground">
              {orderNumber}
            </span>
          </div>
        )}
        {hasDiscount && (
          <>
            <div className="flex justify-between py-2.5">
              <span className="text-muted-foreground">{t('subtotal')}</span>
              <span className="font-medium tabular-nums text-foreground">
                {formatMoney(cost.subtotalAmount)}
              </span>
            </div>
            <div className="flex justify-between py-2.5 text-olive">
              <span>
                {appliedDiscount?.code
                  ? `${appliedDiscount.code} (−${appliedDiscount.discountPercent}%)`
                  : t('discount')}
              </span>
              <span className="font-medium tabular-nums">
                −{formatMoney(cost.discountAmount)}
              </span>
            </div>
          </>
        )}
        <div className="flex justify-between py-2.5">
          <span className="text-muted-foreground">{t('fulfillmentLabel')}</span>
          <span className="font-medium text-foreground">
            {fulfillment.method === 'pickup'
              ? t('studioPickup')
              : t('localDelivery')}
          </span>
        </div>
        <div className="flex justify-between py-2.5">
          <span className="text-muted-foreground">{t('orderDeliveryDate')}</span>
          <span className="font-medium tabular-nums text-foreground">
            {formatLocalizedDate(fulfillment.date, i18n.language)}
          </span>
        </div>
        <div className="flex justify-between py-2.5">
          <span className="text-muted-foreground">{t('timeWindow')}</span>
          <span className="font-medium tabular-nums text-foreground">
            {slotLabel}
          </span>
        </div>
      </div>

      <p className="mt-4 text-[12px] leading-relaxed text-muted-foreground">
        {t('disclaimer')}
      </p>

      <div className="mt-6 flex flex-col gap-2.5">
        {orderNumber && (
          <button
            type="button"
            onClick={onTrack}
            className="h-[50px] w-full rounded-[6px] bg-botanical text-[14px] font-medium tracking-[0.04em] text-background transition-colors duration-150 hover:bg-botanical/90 cursor-pointer"
          >
            {t('tracking.trackPreviewButton')}
          </button>
        )}
        <button
          type="button"
          onClick={onBack}
          className="h-11 w-full rounded-[6px] border border-border text-[13px] font-medium text-foreground transition-colors duration-150 hover:bg-secondary cursor-pointer"
        >
          {t('backBag')}
        </button>
      </div>
    </div>
  );
}
