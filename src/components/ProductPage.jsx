import { useTranslation } from 'react-i18next';
import BouquetImage from './BouquetImage';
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
import { ADD_ONS, localizeAddon } from '@/data/addons';
import { getDeliveryDateRange } from '@/lib/deliveryDates';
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
  onToggleSave,
  onAddToCart,
}) {
  const { t } = useTranslation();
  const images = product?.images || [];
  const variants = product?.variants || [];

  const firstAngle =
    images.find((image) => image.angle === 'front')?.angle || images[0]?.angle;
  const [angle, setAngle] = useState(firstAngle);
  const [selectedVariantId, setSelectedVariantId] = useState(variants[0]?.id);
  const [expectedDate, setExpectedDate] = useState(
    () => getDeliveryDateRange().minIso,
  );
  const [cardOption, setCardOption] = useState('print');
  const [cardTo, setCardTo] = useState('');
  const [cardFrom, setCardFrom] = useState('');
  const [giftNote, setGiftNote] = useState('');
  const [zoomed, setZoomed] = useState(false);
  const touchStartX = useRef(null);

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

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 45 && images.length > 1) {
      cycleAngle(delta < 0 ? 1 : -1);
    }
    touchStartX.current = null;
  };

  const handleAdd = () => {
    onAddToCart({
      product,
      variant: activeVariant,
      expectedDate,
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
          >
            {activeImage && (
              <BouquetImage
                images={images}
                active={activeImage}
                onClick={() => setZoomed(true)}
                className="h-full w-full object-contain transition-opacity duration-300 cursor-zoom-in"
              />
            )}

            <span className="absolute bottom-3 left-3 rounded-full bg-foreground/80 px-3 py-1 text-xs font-semibold text-white">
              {t(angle + 'View', angle)}
            </span>

            <button
              type="button"
              onClick={() => setZoomed(true)}
              aria-label={t('zoomIn')}
              className="absolute right-4 bottom-4 grid size-11 place-items-center rounded-full bg-white/90"
            >
              <ZoomIn size={19} />
            </button>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => cycleAngle(-1)}
                  aria-label={t('prev')}
                  className="absolute left-2.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-foreground shadow-xs cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => cycleAngle(1)}
                  aria-label={t('next')}
                  className="absolute right-2.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-foreground shadow-xs cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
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
              className="mb-3 text-[11px] uppercase tracking-[0.1em]"
            >
              {product.metafields.badge}
            </Badge>
            <h1 className="font-serif text-[36px] font-normal leading-[1.1] tracking-[-0.01em] lg:text-[44px]">
              {product.title}
            </h1>
            <div className="mt-2.5 font-sans text-[17px] font-medium tabular-nums text-foreground">
              {formatMoney(activeVariant.price)}
            </div>
          </div>

          {/* Emotional Narrative + Flower Meaning (Borderless editorial treatment) */}
          <div className="space-y-4">
            <p className="text-[15px] leading-[1.7] text-muted-foreground">
              {product.description}
            </p>
            {product.metafields.meaning && (
              <div className="border-l-2 border-terracotta/55 pl-4 py-0.5">
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-terracotta">
                  <Flower2 className="h-3.5 w-3.5" strokeWidth={1.6} />{' '}
                  {t('flowerMeaning')}
                </div>
                <p className="text-[14px] leading-relaxed text-muted-foreground">
                  {product.metafields.meaning}
                </p>
              </div>
            )}
          </div>

          {/* Variant Size Selector */}
          <div className="border-t border-border pt-5">
            <div className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {t('size')}
            </div>
            <RadioGroup
              aria-label={t('size')}
              value={selectedVariantId}
              onValueChange={setSelectedVariantId}
              className="grid-cols-2"
            >
              {variants.map((variant) => (
                <RadioGroupCard key={variant.id} value={variant.id}>
                  <div className="flex flex-wrap items-center justify-between gap-1 text-[14px] font-medium">
                    <span>{variant.title}</span>
                    <span className="tabular-nums">
                      {formatMoney(variant.price)}
                    </span>
                  </div>
                  {variant.subtitle && (
                    <div className="mt-0.5 text-[12px] text-muted-foreground">
                      {variant.subtitle}
                    </div>
                  )}
                </RadioGroupCard>
              ))}
            </RadioGroup>
          </div>

          {/* Expected Delivery Date Selector (4–30 days ahead) */}
          <div className="border-t border-border pt-5">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <label
                htmlFor="pdp-delivery-date"
                className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground"
              >
                {t('expectedDeliveryDate')}
              </label>
              <span className="text-[11px] text-terracotta">
                {t('deliveryWindowBadge')}
              </span>
            </div>
            <DeliveryDatePicker
              id="pdp-delivery-date"
              value={expectedDate}
              onChange={setExpectedDate}
            />
            <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
              {t('deliveryLeadTimeNote')}
            </p>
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

          {/* Primary Add to Bag CTA */}
          <div className="product-actions flex gap-3">
            <Button
              size="lg"
              className="h-12 flex-1 rounded-full px-5 text-[12px] uppercase tracking-[0.12em]"
              onClick={handleAdd}
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.6} /> {t('add')}{' '}
              — {formatMoney(activeVariant.price)}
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

          {/* 4 Hairline Editorial Accordions (Léselle × Ronas IT inspired) */}
          <div className="divide-y divide-border/80 border-y border-border/80">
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
                </div>
              </div>
            </AccordionSection>

            {/* 3. Ordering & Delivery */}
            <AccordionSection icon={Truck} title={t('orderingDelivery')}>
              <div className="space-y-2 text-xs leading-relaxed text-muted-foreground">
                <p>{t('sameDayNote')}</p>
                <p>{t('preorderAdvice')}</p>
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

      {/* Related Bouquets */}
      <section className="mt-16 border-t border-border pt-12">
        <h2 className="mb-8 font-serif text-[32px] font-normal md:text-[36px]">
          {t('related')}
        </h2>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:gap-x-8">
          {related.map((item) => (
            <Link
              key={item.id}
              to={'/products/' + encodeURIComponent(item.handle)}
              className="group"
            >
              <div className="aspect-[3/4] overflow-hidden rounded-[10px] bg-studio">
                <img
                  src={item.featuredImage?.url}
                  alt={item.title}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-serif text-[22px] font-normal leading-snug transition-colors duration-150 group-hover:text-terracotta">
                  {item.title}
                </h3>
                <span className="text-[14px] font-medium tabular-nums">
                  {formatMoney(item.priceRange.minVariantPrice)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <Dialog open={zoomed} onOpenChange={setZoomed}>
        <DialogContent className="inset-0 h-dvh max-h-dvh max-w-none translate-x-0 rounded-none border-none bg-studio md:top-0 md:max-h-dvh md:translate-y-0 md:rounded-none">
          <DialogTitle className="sr-only">{product.title}</DialogTitle>
          <div
            className="relative h-full touch-pan-y"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <BouquetImage
              images={images}
              active={activeImage}
              className="size-full cursor-zoom-out object-contain duration-300"
              onClick={() => setZoomed(false)}
            />
            {images.length > 1 &&
              [-1, 1].map((step) => (
                <button
                  key={step}
                  aria-label={t(step < 0 ? 'prev' : 'next')}
                  onClick={() => cycleAngle(step)}
                  className={cn(
                    'absolute top-1/2 grid size-11 place-items-center rounded-full bg-white/90',
                    step < 0 ? 'left-4' : 'right-4',
                  )}
                >
                  {step < 0 ? <ChevronLeft /> : <ChevronRight />}
                </button>
              ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
