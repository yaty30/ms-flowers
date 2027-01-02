import React, { useEffect, useState } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { useTranslation } from 'react-i18next';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Flower2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/lib/commerce';
import { cn } from '@/lib/utils';

export default function AddonQuickViewModal({
  addon,
  open,
  onOpenChange,
  isSelected,
  onToggleAddon,
}) {
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);
  const [brokenUrls, setBrokenUrls] = useState({});

  const activeAddonRef = React.useRef(addon);
  if (addon) activeAddonRef.current = addon;
  const displayAddon = addon || activeAddonRef.current;

  useEffect(() => {
    setActiveIndex(0);
  }, [displayAddon?.id, open]);

  if (!displayAddon) return null;

  const gallery =
    Array.isArray(displayAddon.images) && displayAddon.images.length > 0
      ? displayAddon.images
      : displayAddon.featuredImage?.url
        ? [displayAddon.featuredImage]
        : [];

  const safeIndex = Math.min(activeIndex, Math.max(0, gallery.length - 1));
  const activeImage = gallery[safeIndex] || null;
  const hasMultiple = gallery.length > 1;
  const priceLabel = formatMoney(displayAddon.variants[0].price);

  const cycle = (dir) => {
    if (!hasMultiple) return;
    setActiveIndex((prev) => (prev + dir + gallery.length) % gallery.length);
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="addon-quickview-overlay fixed inset-0 z-50 bg-foreground/40 backdrop-blur-[2px]" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className={cn(
            'addon-quickview-dialog fixed z-50 flex flex-col overflow-hidden bg-background text-foreground shadow-[0_28px_80px_-18px_rgba(32,36,30,0.32)] focus:outline-none',
            // Mobile: tall editorial bottom sheet
            'inset-x-0 bottom-0 max-h-[96dvh] rounded-t-[22px] border-t border-border',
            // Desktop: expansive editorial showcase modal
            'md:inset-auto md:left-1/2 md:top-1/2 md:max-h-[min(94dvh,900px)] md:w-[min(1180px,calc(100vw-2.5rem))] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-[16px] md:border md:border-border',
          )}
        >
          {/* Mobile sheet drag indicator */}
          <div className="flex shrink-0 justify-center pt-2.5 pb-1 md:hidden">
            <span className="h-1 w-10 rounded-full bg-border" />
          </div>

          {/* Close button */}
          <DialogPrimitive.Close
            aria-label={t('close')}
            className="absolute right-3.5 top-3.5 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border/70 bg-background/85 text-muted-foreground backdrop-blur-sm transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:right-4 md:top-4"
          >
            <X className="h-4 w-4" strokeWidth={1.6} />
          </DialogPrimitive.Close>

          {/* Scrollable editorial body */}
          <div className="overflow-y-auto overscroll-contain px-5 pb-6 pt-2 md:grid md:grid-cols-[1.22fr_1fr] md:gap-12 md:p-11">
            {/* Left column: square editorial photography + gallery */}
            <div className="flex flex-col gap-4">
              <div className="relative aspect-square w-full overflow-hidden rounded-[10px] border border-border/60 bg-studio">
                {activeImage?.url && !brokenUrls[activeImage.url] ? (
                  <img
                    key={activeImage.url}
                    src={activeImage.url}
                    alt={activeImage.altText || displayAddon.title}
                    onError={() =>
                      setBrokenUrls((prev) => ({
                        ...prev,
                        [activeImage.url]: true,
                      }))
                    }
                    className="welcome-fade h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-secondary/50 text-muted-foreground">
                    <Flower2 className="h-7 w-7 opacity-60" strokeWidth={1.4} />
                    <span className="text-[11px] uppercase tracking-[0.12em]">
                      {t('states.imageUnavailable')}
                    </span>
                  </div>
                )}

                {hasMultiple && (
                  <>
                    <button
                      type="button"
                      onClick={() => cycle(-1)}
                      aria-label={t('prev')}
                      className="absolute left-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border/70 bg-background/85 text-foreground backdrop-blur-sm transition-colors hover:bg-background"
                    >
                      <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
                    </button>
                    <button
                      type="button"
                      onClick={() => cycle(1)}
                      aria-label={t('next')}
                      className="absolute right-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border/70 bg-background/85 text-foreground backdrop-blur-sm transition-colors hover:bg-background"
                    >
                      <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
                    </button>
                  </>
                )}
              </div>

              {hasMultiple && (
                <div
                  role="tablist"
                  aria-label={t('addons.galleryLabel')}
                  className="flex items-center gap-2.5"
                >
                  {gallery.map((img, idx) => {
                    const active = idx === safeIndex;
                    return (
                      <button
                        key={img.id || img.url}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveIndex(idx)}
                        className={cn(
                          'h-[72px] w-[72px] shrink-0 cursor-pointer overflow-hidden rounded-[8px] border bg-studio transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                          active
                            ? 'border-foreground ring-1 ring-foreground/20'
                            : 'border-border/70 opacity-75 hover:opacity-100',
                        )}
                      >
                        <img
                          src={img.url}
                          alt={img.altText || `${displayAddon.title} ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right column: editorial details, specs & desktop CTA */}
            <div className="mt-5 flex flex-col justify-between md:mt-0 md:pr-6">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-terracotta">
                  {t('addonTag')}
                </div>

                <DialogPrimitive.Title className="mt-2 font-serif text-[28px] font-normal leading-[1.16] tracking-[-0.01em] text-foreground md:text-[38px]">
                  {displayAddon.title}
                </DialogPrimitive.Title>

                <div className="mt-3 flex items-center gap-2.5">
                  <span className="text-[19px] font-medium tabular-nums text-foreground">
                    {priceLabel}
                  </span>
                  {isSelected && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-[0.08em] text-botanical">
                      <Check className="h-3 w-3" strokeWidth={1.8} />
                      {t('addons.addedShort')}
                    </span>
                  )}
                </div>

                {displayAddon.description && (
                  <p className="mt-5 text-[15px] leading-[1.8] text-muted-foreground">
                    {displayAddon.description}
                  </p>
                )}

                {displayAddon.specifications?.length > 0 && (
                  <div className="mt-7 border-t border-border/80 pt-5">
                    <div className="mb-3 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                      {t('addons.specifications')}
                    </div>
                    <dl className="divide-y divide-border/60 text-[14px]">
                      {displayAddon.specifications.map((spec) => (
                        <div
                          key={spec.key}
                          className="grid grid-cols-[124px_1fr] gap-4 py-3"
                        >
                          <dt className="text-muted-foreground">{spec.label}</dt>
                          <dd className="text-foreground">{spec.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
              </div>

              {/* Desktop inline action button */}
              <div className="mt-7 hidden pt-2 md:block">
                <Button
                  size="lg"
                  variant={isSelected ? 'outline' : 'default'}
                  className={cn(
                    'h-12 w-full rounded-full text-[12px] uppercase tracking-[0.12em]',
                    isSelected &&
                      'border-botanical/35 text-botanical hover:bg-secondary/70',
                  )}
                  onClick={() => onToggleAddon(displayAddon)}
                >
                  {isSelected ? (
                    <>
                      <Check className="h-4 w-4" strokeWidth={1.7} />
                      {t('addons.removeFromBag')}
                    </>
                  ) : (
                    t('addons.addToCart')
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Mobile sticky bottom CTA */}
          <div className="shrink-0 border-t border-border bg-background/95 px-5 pt-3 pb-[calc(14px+env(safe-area-inset-bottom))] backdrop-blur-sm md:hidden">
            <Button
              size="lg"
              variant={isSelected ? 'outline' : 'default'}
              className={cn(
                'h-11 w-full rounded-full text-[12px] uppercase tracking-[0.12em]',
                isSelected &&
                  'border-botanical/35 text-botanical hover:bg-secondary/70',
              )}
              onClick={() => onToggleAddon(displayAddon)}
            >
              {isSelected ? (
                <>
                  <Check className="h-4 w-4" strokeWidth={1.7} />
                  {t('addons.removeFromBag')}
                </>
              ) : (
                t('addons.addToCart')
              )}
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
