import { useTranslation } from 'react-i18next';
import BouquetImage from './BouquetImage';
import PhotoLightbox from './PhotoLightbox';
import ProductCard from './ProductCard';
import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ZoomIn,
  ArrowLeft,
  Check,
  Heart,
  ShoppingBag,
  Ruler,
  Ribbon,
  Plus,
  Sparkles,
  Mail,
  Flame,
  Flower2,
  Gift,
  Truck,
  Droplets,
} from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupCard } from '@/components/ui/radio-group';
import { DeliveryDatePicker } from '@/components/ui/date-picker';
import { Link } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { useDevScenarios } from '@/context/DevScenarioContext';
import { ADD_ONS, localizeAddon } from '@/data/addons';
import { getProductAvailability } from '@/lib/availability';
import {
  findNextAvailableDeliveryDate,
  formatDeliveryDate,
  getDeliveryDateStatus,
} from '@/lib/deliveryDates';
import { formatMoney } from '@/lib/commerce';
import { cn } from '@/lib/utils';

const MAX_CARD_CHARS = 120;

function AccordionSection({ icon: Icon, title, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full cursor-pointer items-center justify-between py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-foreground transition-colors hover:text-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="inline-flex items-center gap-2">
          <Icon className="h-3.5 w-3.5 text-terracotta" />
          {title}
        </span>
        <ChevronDown
          className={cn(
            'h-4 w-4 text-muted-foreground transition-transform duration-200 ease-out',
            open && 'rotate-180',
          )}
        />
      </button>
      <div
        inert={!open || undefined}
        aria-hidden={!open}
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-200 ease-out',
          open
            ? 'grid-rows-[1fr] opacity-100'
            : 'pointer-events-none grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="overflow-hidden">
          <div className="pb-4 pt-0.5">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default function ProductPage({
  product,
  related,
  isSaved,
  savedIds = [],
  onToggleSave,
  onAddToCart,
}) {
  const { t, i18n } = useTranslation();
  const { fulfillment, setFulfillment } = useCart();
  const { scenarios } = useDevScenarios();
  const images = product?.images || [];
  const variants = product?.variants || [];
  const availability = getProductAvailability(product);
  const firstAvailableVariant =
    variants.find((v) => v.availableForSale !== false) || variants[0];

  const firstAngle =
    images.find((image) => image.angle === 'front')?.angle || images[0]?.angle;
  const [angle, setAngle] = useState(firstAngle);
  const [selectedVariantId, setSelectedVariantId] = useState(
    firstAvailableVariant?.id,
  );
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [cardOption, setCardOption] = useState('blank');
  const [cardTo, setCardTo] = useState('');
  const [cardFrom, setCardFrom] = useState('');
  const [giftNote, setGiftNote] = useState('');
  const [zoomed, setZoomed] = useState(false);
  const [relatedPreview, setRelatedPreview] = useState(null);
  const [inlineCtaVisible, setInlineCtaVisible] = useState(true);
  const [relatedVisible, setRelatedVisible] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const inlineCtaRef = useRef(null);
  const relatedRef = useRef(null);
  const touchStartRef = useRef(null);

  // IntersectionObserver for mobile sticky Add-to-Bag bar:
  // Hide when inline CTA, Recommended Products, or Footer is visible.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;

    const ctaEl = inlineCtaRef.current;
    const relEl = relatedRef.current;
    const footerEl = document.getElementById('studio');

    const ctaObs = new IntersectionObserver(
      ([entry]) => setInlineCtaVisible(entry.isIntersecting),
      { threshold: 0.1 },
    );
    const relObs = new IntersectionObserver(
      ([entry]) => setRelatedVisible(entry.isIntersecting),
      { threshold: 0.05 },
    );
    const footerObs = new IntersectionObserver(
      ([entry]) => setFooterVisible(entry.isIntersecting),
      { threshold: 0.05 },
    );

    if (ctaEl) ctaObs.observe(ctaEl);
    if (relEl) relObs.observe(relEl);
    if (footerEl) footerObs.observe(footerEl);

    return () => {
      ctaObs.disconnect();
      relObs.disconnect();
      footerObs.disconnect();
    };
  }, [product?.id]);

  const showMobileStickyBar =
    !inlineCtaVisible && !relatedVisible && !footerVisible;

  const cycleAngle = (dir) => {
    if (images.length <= 1) return;
    const idx = images.findIndex((i) => i.angle === angle);
    const nextIdx = (idx + dir + images.length) % images.length;
    setAngle(images[nextIdx].angle);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (!zoomed && !e.target.closest('.product-gallery')) return;
      if (
        e.defaultPrevented ||
        e.target.closest(
          'textarea, input, select, [contenteditable], [role="radiogroup"]',
        )
      )
        return;
      if (e.key === 'ArrowRight') cycleAngle(1);
      if (e.key === 'ArrowLeft') cycleAngle(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!product) return null;

  const activeImage =
    images.find((i) => i.angle === angle) || product.featuredImage;
  const activeVariant =
    variants.find((v) => v.id === selectedVariantId) || variants[0];
  const isProductUnavailable = availability !== 'available';
  const isSelectedVariantUnavailable =
    isProductUnavailable || activeVariant?.availableForSale === false;

  const dateStatus = getDeliveryDateStatus(
    fulfillment.date,
    fulfillment.method,
    scenarios.delivery,
    new Date(),
    fulfillment.date,
  );
  const isDateUnavailable = dateStatus !== 'available';
  const suggestedNextDate = isDateUnavailable
    ? findNextAvailableDeliveryDate(
        fulfillment.date,
        fulfillment.method,
        scenarios.delivery,
        new Date(),
        fulfillment.date,
      )
    : null;

  const handleTouchStart = (e) => {
    if (e.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current || e.changedTouches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    if (
      Math.abs(dx) > 45 &&
      Math.abs(dx) > Math.abs(dy) * 1.3 &&
      images.length > 1
    ) {
      cycleAngle(dx < 0 ? 1 : -1);
    }
    touchStartRef.current = null;
  };

  const handleTouchCancel = () => {
    touchStartRef.current = null;
  };

  const handleAdd = () => {
    onAddToCart({
      product,
      variant: activeVariant,
      expectedDate: fulfillment.date,
      cardOption,
      cardTo: cardOption === 'print' ? cardTo : '',
      cardFrom: cardOption === 'print' ? cardFrom : '',
      giftNote: cardOption === 'print' ? giftNote : '',
    });
  };

  const remainingChars = Math.max(0, MAX_CARD_CHARS - giftNote.length);

  return (
    <div className="page-container pb-16">
      <nav className="flex items-center gap-3 py-5 text-[12px] text-muted-foreground lg:py-7">
        <Link
          className="flex items-center gap-2 hover:underline"
          to="/#collection"
        >
          <ArrowLeft size={16} /> {t('collection')}
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="text-foreground">
          {product.title}
        </span>
      </nav>

      <div className="product-detail-grid">
        {/* Left: Sticky Multi-Angle Gallery */}
        <div className="product-gallery">
          <div
            className="product-stage relative touch-pan-y overflow-hidden rounded-[10px] bg-studio"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchCancel}
          >
            {activeImage && (
              <BouquetImage
                images={images}
                active={activeImage}
                onClick={() => setZoomed(true)}
                className="h-full w-full object-contain object-center transition-opacity duration-300 cursor-zoom-in"
              />
            )}

            <button
              type="button"
              onClick={() => setZoomed(true)}
              aria-label={t('zoomIn')}
              className="absolute right-3 bottom-3 grid h-11 w-11 place-items-center rounded-full bg-background/88 text-foreground backdrop-blur-xs transition-colors duration-150 hover:bg-background cursor-pointer"
            >
              <ZoomIn size={19} strokeWidth={1.5} />
            </button>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => cycleAngle(-1)}
                  aria-label={t('prev')}
                  className="absolute left-2.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-background/88 text-foreground backdrop-blur-xs transition-colors duration-150 hover:bg-background cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={() => cycleAngle(1)}
                  aria-label={t('next')}
                  className="absolute right-2.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-background/88 text-foreground backdrop-blur-xs transition-colors duration-150 hover:bg-background cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
                </button>
              </>
            )}
          </div>

          <div className="product-thumbs">
            {images.map((img) => {
              const isActive = img.angle === angle;
              return (
                <button
                  key={img.id}
                  aria-pressed={isActive}
                  type="button"
                  onClick={() => {
                    setAngle(img.angle);
                    setZoomed(false);
                  }}
                  className={cn(
                    'overflow-hidden rounded-lg border bg-card text-center transition-colors cursor-pointer',
                    isActive ? 'border-primary' : 'border-transparent',
                  )}
                >
                  <img
                    src={img.url}
                    alt={img.altText}
                    className="aspect-square w-full object-cover"
                  />
                  <span
                    className={cn(
                      'block py-1.5 text-xs font-semibold',
                      isActive ? 'text-foreground' : 'text-muted-foreground',
                    )}
                  >
                    {t(img.angle, img.angle)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Editorial Info & Buy Box */}
        <section className="product-info flex min-w-0 flex-col gap-6">
          <div>
            <Badge
              variant="sage"
              className={cn(
                'mb-3 text-[11px] uppercase tracking-[0.1em]',
                isProductUnavailable && 'bg-foreground/85 text-background',
              )}
            >
              {availability === 'temporarily_unavailable'
                ? t('states.temporarilyUnavailable')
                : availability === 'sold_out'
                  ? t('states.soldOut')
                  : product.metafields.badge}
            </Badge>
            <h1 className="font-serif text-[36px] font-normal leading-[1.1] tracking-[-0.01em] lg:text-[44px]">
              {product.title}
            </h1>
            <div className="mt-2.5 font-sans text-[17px] font-medium tabular-nums text-foreground">
              {formatMoney(activeVariant.price)}
            </div>
          </div>

          {/* Emotional Narrative (Flower meaning moved to collapsible accordion below) */}
          <p className="text-[15px] leading-[1.7] text-muted-foreground">
            {product.description}
          </p>

          {/* Variant Size Selector + Visual Size Guide */}
          <div className="border-t border-border pt-5">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                {t('size')}
              </span>
              <button
                type="button"
                aria-expanded={showSizeGuide}
                onClick={() => setShowSizeGuide((v) => !v)}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Ruler className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>{t('sizeGuide')}</span>
              </button>
            </div>
            <RadioGroup
              aria-label={t('size')}
              value={selectedVariantId}
              onValueChange={setSelectedVariantId}
              className="grid-cols-2"
            >
              {variants.map((variant) => {
                const variantUnavailable = variant.availableForSale === false;
                return (
                  <RadioGroupCard
                    key={variant.id}
                    value={variant.id}
                    disabled={variantUnavailable}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1 text-[14px] font-medium">
                      <span>{variant.title}</span>
                      <span className="tabular-nums">
                        {variantUnavailable
                          ? t('states.variantUnavailable')
                          : formatMoney(variant.price)}
                      </span>
                    </div>
                    {variant.subtitle && (
                      <div className="mt-0.5 text-[12px] text-muted-foreground">
                        {variant.subtitle}
                      </div>
                    )}
                  </RadioGroupCard>
                );
              })}
            </RadioGroup>

            {/* Collapsible Botanical Size Comparison Guide */}
            <div
              inert={!showSizeGuide || undefined}
              aria-hidden={!showSizeGuide}
              className={cn(
                'grid transition-[grid-template-rows,opacity] duration-200 ease-out',
                showSizeGuide
                  ? 'mt-3.5 grid-rows-[1fr] opacity-100'
                  : 'pointer-events-none grid-rows-[0fr] opacity-0',
              )}
            >
              <div className="overflow-hidden">
                <div className="rounded-[10px] border border-border/80 bg-secondary/45 px-4 py-4">
                  <svg
                    viewBox="0 0 320 156"
                    className="mx-auto w-full max-w-[290px]"
                    role="img"
                    aria-label={t('sizeGuide')}
                  >
                    {[
                      { x: 88, scale: 0.82, label: t('standard') },
                      { x: 232, scale: 1.0, label: t('deluxe') },
                    ].map((b) => (
                      <g key={b.label}>
                        <g transform={`translate(${b.x} 126) scale(${b.scale})`}>
                          <ellipse cx="0" cy="2" rx="34" ry="4.5" fill="#77816b" opacity="0.16" />
                          <path
                            d="M-48 -96 L-15 -32 L-18 0 L18 0 L15 -32 L48 -96 L0 -68Z"
                            fill="#e7dfd2"
                            stroke="#cfc3b0"
                          />
                          <path d="M-48 -96 L15 -32 L-15 -32Z" fill="#f3ede2" />
                          <path d="M48 -96 L-15 -32 L15 -32Z" fill="#ddd2c1" />
                          <ellipse cx="-22" cy="-98" rx="9" ry="11" fill="#d9b4ae" />
                          <ellipse cx="0" cy="-110" rx="10" ry="12" fill="#efe4d6" stroke="#d5c6b1" strokeWidth="0.7" />
                          <ellipse cx="22" cy="-99" rx="9" ry="11" fill="#d9b4ae" />
                          <ellipse cx="0" cy="-86" rx="9" ry="10" fill="#e5c8c1" />
                          <ellipse cx="-14" cy="-76" rx="7" ry="9" fill="#8d9981" />
                          <ellipse cx="16" cy="-77" rx="7" ry="9" fill="#a2ad96" />
                          <path
                            d="M-16 -33 Q-36 -44 -26 -24 Q-19 -20 0 -33 Q36 -45 26 -24 Q19 -19 0 -33"
                            stroke="#3d493b"
                            strokeWidth="3.2"
                            fill="none"
                          />
                        </g>
                        <text
                          x={b.x}
                          y="148"
                          fontSize="11.5"
                          textAnchor="middle"
                          fill="#2f352e"
                        >
                          {b.label}
                        </text>
                      </g>
                    ))}
                  </svg>
                  <p className="mt-2 text-center text-[12px] leading-relaxed text-muted-foreground">
                    {t('sizeGuideNote', {
                      dimensions: product.metafields.dimensions,
                    })}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Order Expected Delivery Date Selector (4–30 days ahead, synced with order) */}
          <div className="border-t border-border pt-5">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <label
                htmlFor="pdp-delivery-date"
                className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground"
              >
                {t('orderDeliveryDate')}
              </label>
              <span className="text-[11px] text-terracotta">
                {t('deliveryWindowBadge')}
              </span>
            </div>
            <DeliveryDatePicker
              id="pdp-delivery-date"
              value={fulfillment.date}
              method={fulfillment.method}
              hasError={isDateUnavailable}
              onChange={(nextDate) => setFulfillment({ date: nextDate })}
            />
            {isDateUnavailable ? (
              <div
                role="alert"
                className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[#A34B3F]/30 bg-[#A34B3F]/5 px-3 py-2 text-[12px] text-[#8E3C31]"
              >
                <span>
                  {dateStatus === 'closed'
                    ? t('states.dateClosed')
                    : t('states.dateFullyBooked')}
                </span>
                {suggestedNextDate && (
                  <button
                    type="button"
                    onClick={() => setFulfillment({ date: suggestedNextDate })}
                    className="font-medium underline underline-offset-4 transition-colors hover:text-foreground cursor-pointer"
                  >
                    {t('states.useNextAvailable', {
                      date: formatDeliveryDate(suggestedNextDate, i18n.language),
                    })}
                  </button>
                )}
              </div>
            ) : (
              <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
                {t('deliveryLeadTimeNote')}
              </p>
            )}
          </div>

          {/* Structured Greeting Card Customizer (Simplified — no nested outer card) */}
          <div className="border-t border-border pt-5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                {t('greetingCard')}
              </span>
              <span className="text-[12px] text-olive">{t('free')}</span>
            </div>

            <div
              className="grid grid-cols-3 gap-1.5 rounded-full border border-border bg-secondary/60 p-1"
              role="group"
              aria-label={t('greetingCard')}
            >
              {[
                { id: 'print', label: t('cardPrint') },
                { id: 'blank', label: t('cardBlank') },
                { id: 'none', label: t('cardNone') },
              ].map((opt) => {
                const active = cardOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCardOption(opt.id)}
                    className={cn(
                      'h-8 rounded-full px-2 text-[12px] font-medium transition-colors duration-150 cursor-pointer truncate',
                      active
                        ? 'bg-olive text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {cardOption === 'print' && (
              <div className="mt-3.5 space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="card-to"
                      className="mb-1 block text-[12px] font-medium text-muted-foreground"
                    >
                      {t('cardTo')}
                    </label>
                    <Input
                      id="card-to"
                      maxLength={30}
                      placeholder={t('cardToPlaceholder')}
                      value={cardTo}
                      onChange={(e) => setCardTo(e.target.value)}
                      className="h-10 rounded-lg bg-card text-[14px]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="card-from"
                      className="mb-1 block text-[12px] font-medium text-muted-foreground"
                    >
                      {t('cardFrom')}
                    </label>
                    <Input
                      id="card-from"
                      maxLength={40}
                      placeholder={t('cardFromPlaceholder')}
                      value={cardFrom}
                      onChange={(e) => setCardFrom(e.target.value)}
                      className="h-10 rounded-lg bg-card text-[14px]"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-[12px] text-muted-foreground">
                    <label htmlFor="gift-note" className="font-medium">
                      {t('cardMessage')}
                    </label>
                    <span className="tabular-nums">
                      {t('charsLeft', { count: remainingChars })}
                    </span>
                  </div>
                  <Textarea
                    id="gift-note"
                    maxLength={MAX_CARD_CHARS}
                    placeholder={t('message')}
                    value={giftNote}
                    onChange={(e) => setGiftNote(e.target.value)}
                    className="min-h-[80px] rounded-lg bg-card text-[14px]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Primary Inline Add to Bag CTA */}
          <div ref={inlineCtaRef} className="space-y-2.5">
            <div className="flex gap-3">
              <Button
                size="lg"
                disabled={isSelectedVariantUnavailable}
                className="h-12 flex-1 rounded-full px-5 text-[12px] uppercase tracking-[0.12em]"
                onClick={handleAdd}
              >
                {!isSelectedVariantUnavailable && (
                  <ShoppingBag className="h-4 w-4" strokeWidth={1.6} />
                )}
                {availability === 'temporarily_unavailable'
                  ? t('states.temporarilyUnavailable')
                  : isSelectedVariantUnavailable
                    ? t('states.soldOut')
                    : `${t('add')} — ${formatMoney(activeVariant.price)}`}
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-12 w-12 rounded-full"
                onClick={() => onToggleSave(product.id)}
                aria-label={isSaved ? t('unsave') : t('save')}
              >
                <Heart
                  className="h-5 w-5"
                  strokeWidth={1.6}
                  fill={isSaved ? '#a87560' : 'none'}
                  color={isSaved ? '#a87560' : 'currentColor'}
                />
              </Button>
            </div>
            {isProductUnavailable && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted-foreground">
                <span>
                  {availability === 'temporarily_unavailable'
                    ? t('states.temporarilyUnavailableNote')
                    : t('states.soldOutNote')}
                </span>
                <Link
                  to="/#collection"
                  className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-terracotta"
                >
                  {t('states.browseAlternatives')}
                </Link>
              </div>
            )}
          </div>

          {/* Complete Your Gift Add-Ons (Simplified — clean hairline list directly on canvas) */}
          <div className="border-t border-border pt-5">
            <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {t('completeGift')}
            </div>
            <div className="divide-y divide-border/70">
              {ADD_ONS.map((rawAddon) => {
                const addon = localizeAddon(rawAddon, t);
                const Icon =
                  addon.icon === 'card'
                    ? Mail
                    : addon.icon === 'candle'
                      ? Flame
                      : Sparkles;
                return (
                  <div
                    key={addon.id}
                    className="flex min-w-0 items-center justify-between gap-3 py-3"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <Icon
                        className="h-4 w-4 shrink-0 text-olive"
                        strokeWidth={1.5}
                      />
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2">
                          <span className="truncate text-[14px] font-medium text-foreground">
                            {addon.title}
                          </span>
                          <span className="shrink-0 text-[13px] font-medium tabular-nums text-terracotta">
                            +{formatMoney(addon.variants[0].price)}
                          </span>
                        </div>
                        <div className="line-clamp-2 text-[13px] leading-snug text-muted-foreground">
                          {addon.subtitle}
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 min-w-[68px] shrink-0 px-3 text-[11px] uppercase tracking-[0.08em]"
                      onClick={() =>
                        onAddToCart({
                          product: addon,
                          variant: addon.variants[0],
                        })
                      }
                    >
                      <Plus className="h-3.5 w-3.5" /> {t('addShort')}
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Hairline Editorial Accordions */}
          <div className="divide-y divide-border/80 border-y border-border/80">
            {/* 0. Flower Symbolism (moved here so Add to Bag stays above the fold) */}
            {product.metafields.meaning && (
              <AccordionSection icon={Flower2} title={t('flowerMeaning')}>
                <p className="text-[13.5px] leading-[1.7] text-muted-foreground">
                  {product.metafields.meaning}
                </p>
              </AccordionSection>
            )}

            {/* 1. Perfect For */}
            {product.metafields.occasions?.length > 0 && (
              <AccordionSection icon={Gift} title={t('perfectFor')} defaultOpen>
                <ul className="grid gap-1.5 pl-1">
                  {product.metafields.occasions.map((occ) => (
                    <li
                      key={occ}
                      className="flex items-center gap-2 text-sm text-muted-foreground"
                    >
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta/70" />
                      <span>{occ}</span>
                    </li>
                  ))}
                </ul>
              </AccordionSection>
            )}

            {/* 2. Specifications & Stems */}
            <AccordionSection icon={Ruler} title={t('specsAndStems')}>
              <div className="space-y-3">
                <ul className="grid gap-1.5">
                  {product.metafields.stems.map((stem) => (
                    <li
                      key={stem}
                      className="flex items-center gap-2 text-sm text-muted-foreground"
                    >
                      <Check className="h-4 w-4 shrink-0 text-[#4d624f]" />
                      <span>{stem}</span>
                    </li>
                  ))}
                </ul>

                <div className="grid gap-1.5 rounded-xl bg-background p-3.5 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Ruler className="h-3.5 w-3.5 shrink-0 text-foreground/70" />
                    <span>
                      {t('approx')} {product.metafields.dimensions}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Ribbon className="h-3.5 w-3.5 shrink-0 text-foreground/70" />
                    <span>{product.metafields.wrapping}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-foreground/70" />
                    <span>{t('includesCardCare')}</span>
                  </div>
                  <p className="border-t border-border/70 pt-2 text-[11.5px] leading-relaxed text-muted-foreground">
                    {t('illustrativePhotoNote')}
                  </p>
                </div>
              </div>
            </AccordionSection>

            {/* 3. Ordering & Delivery */}
            <AccordionSection icon={Truck} title={t('orderingDelivery')}>
              <div className="space-y-2 text-xs leading-relaxed text-muted-foreground">
                <p>{t('deliveryLeadTimeNote')}</p>
                <p>{t('substitutionNote')}</p>
              </div>
            </AccordionSection>

            {/* 4. Flower Care */}
            <AccordionSection icon={Droplets} title={t('flowerCare')}>
              <ul className="space-y-2 text-xs leading-relaxed text-muted-foreground">
                <li>
                  <strong className="text-foreground">{t('trim')}:</strong>{' '}
                  {t('trimText')}
                </li>
                <li>
                  <strong className="text-foreground">{t('water')}:</strong>{' '}
                  {t('waterText')}
                </li>
                <li>
                  <strong className="text-foreground">{t('light')}:</strong>{' '}
                  {t('lightText')}
                </li>
              </ul>
            </AccordionSection>
          </div>
        </section>
      </div>

      {/* Recommended Bouquets (reuses ProductCard, 2×2 on mobile, 4-col on desktop) */}
      <section
        ref={relatedRef}
        className="mt-14 border-t border-border pt-10 md:mt-16 md:pt-12"
      >
        <h2 className="mb-6 font-serif text-[28px] font-normal md:mb-8 md:text-[34px]">
          {t('related')}
        </h2>
        <div className="grid grid-cols-1 gap-x-3.5 gap-y-7 min-[360px]:grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4 lg:gap-x-8">
          {related.map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              isSaved={savedIds.includes(item.id)}
              onToggleSave={onToggleSave}
              onQuickAdd={(p) =>
                onAddToCart({ product: p, variant: p.variants[0] })
              }
              activeAngle={
                relatedPreview?.source === item.id
                  ? relatedPreview.angle
                  : undefined
              }
              onAngleChange={(nextAngle) =>
                setRelatedPreview({ source: item.id, angle: nextAngle })
              }
            />
          ))}
        </div>
      </section>

      {/* Mobile-only Sticky Add to Bag (hidden when inline CTA, Recommended, or Footer is visible) */}
      <div
        aria-hidden={!showMobileStickyBar}
        inert={!showMobileStickyBar || undefined}
        className={cn(
          'fixed inset-x-0 bottom-0 z-35 border-t border-border bg-background/96 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur-md transition-all duration-200 md:hidden',
          showMobileStickyBar
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-full opacity-0',
        )}
      >
        <div className="flex gap-2.5">
          <Button
            size="lg"
            disabled={isSelectedVariantUnavailable}
            className="h-12 flex-1 rounded-full px-5 text-[12px] uppercase tracking-[0.12em]"
            onClick={handleAdd}
          >
            {!isSelectedVariantUnavailable && (
              <ShoppingBag className="h-4 w-4" strokeWidth={1.6} />
            )}
            {availability === 'temporarily_unavailable'
              ? t('states.temporarilyUnavailable')
              : isSelectedVariantUnavailable
                ? t('states.soldOut')
                : `${t('add')} — ${formatMoney(activeVariant.price)}`}
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-12 w-12 shrink-0 rounded-full"
            onClick={() => onToggleSave(product.id)}
            aria-label={isSaved ? t('unsave') : t('save')}
          >
            <Heart
              className="h-5 w-5"
              strokeWidth={1.6}
              fill={isSaved ? '#a87560' : 'none'}
              color={isSaved ? '#a87560' : 'currentColor'}
            />
          </Button>
        </div>
      </div>

      <PhotoLightbox
        open={zoomed}
        onOpenChange={setZoomed}
        title={product.title}
        images={images}
        activeImage={activeImage}
        angle={angle}
        onCycleAngle={cycleAngle}
      />
    </div>
  );
}
