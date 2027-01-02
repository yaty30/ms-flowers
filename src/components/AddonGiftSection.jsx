import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Flower2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ADD_ONS, localizeAddon } from '@/data/addons';
import { useCart } from '@/context/CartContext';
import { formatMoney } from '@/lib/commerce';
import { cn } from '@/lib/utils';
import AddonQuickViewModal from './AddonQuickViewModal';

export default function AddonGiftSection({ onAddToCart }) {
  const { t } = useTranslation();
  const { lines, removeLine } = useCart();
  const [quickViewAddonId, setQuickViewAddonId] = useState(null);
  const [brokenThumbs, setBrokenThumbs] = useState({});

  const localizedAddons = useMemo(
    () => ADD_ONS.map((raw) => localizeAddon(raw, t)),
    [t],
  );

  // Map each add-on variantId to its existing line in the bag (if added)
  const cartLineByAddonId = useMemo(() => {
    const map = new Map();
    localizedAddons.forEach((addon) => {
      const variantId = addon.variants[0]?.id;
      const existing = lines.find((line) => line.merchandiseId === variantId);
      if (existing) map.set(addon.id, existing);
    });
    return map;
  }, [localizedAddons, lines]);

  const selectedSummary = useMemo(() => {
    let count = 0;
    let total = 0;
    let currencyCode;
    localizedAddons.forEach((addon) => {
      const line = cartLineByAddonId.get(addon.id);
      if (line) {
        count += line.quantity;
        total += Number(addon.variants[0].price.amount) * line.quantity;
        currencyCode = addon.variants[0].price.currencyCode;
      }
    });
    return { count, total, currencyCode };
  }, [localizedAddons, cartLineByAddonId]);

  const handleToggleAddon = (addon) => {
    const existingLine = cartLineByAddonId.get(addon.id);
    if (existingLine) {
      removeLine(existingLine.id);
      toast(t('addons.removedToast', { name: addon.title }));
    } else {
      onAddToCart({
        product: addon,
        variant: addon.variants[0],
      });
    }
  };

  const quickViewAddon = useMemo(
    () => localizedAddons.find((a) => a.id === quickViewAddonId) || null,
    [localizedAddons, quickViewAddonId],
  );

  return (
    <div className="border-t border-border pt-5">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          {t('completeGift')}
        </div>
        {selectedSummary.count > 0 && (
          <div className="text-[12px] font-medium tabular-nums text-botanical">
            {t('addons.selectedSummary', {
              count: selectedSummary.count,
              amount: formatMoney({
                amount: selectedSummary.total,
                currencyCode: selectedSummary.currencyCode,
              }),
            })}
          </div>
        )}
      </div>

      <div className="divide-y divide-border/70">
        {localizedAddons.map((addon) => {
          const isSelected = cartLineByAddonId.has(addon.id);
          const thumbUrl = addon.featuredImage?.url;
          const showFallback = !thumbUrl || brokenThumbs[thumbUrl];

          return (
            <div
              key={addon.id}
              onClick={() => setQuickViewAddonId(addon.id)}
              className={cn(
                'group -mx-2.5 flex min-w-0 cursor-pointer items-center justify-between gap-3.5 rounded-[8px] px-2.5 py-3.5 transition-colors duration-150',
                isSelected
                  ? 'bg-secondary/55 hover:bg-secondary/75'
                  : 'hover:bg-secondary/40',
              )}
            >
              <div className="flex min-w-0 flex-1 items-center gap-3.5">
                {/* Square editorial product thumbnail (68px mobile, 78px desktop) */}
                <div
                  className={cn(
                    'relative h-[68px] w-[68px] shrink-0 overflow-hidden rounded-[8px] border bg-studio transition-all duration-150 sm:h-[78px] sm:w-[78px]',
                    isSelected
                      ? 'border-botanical/45 ring-1 ring-botanical/20'
                      : 'border-border/70 group-hover:border-foreground/30',
                  )}
                >
                  {showFallback ? (
                    <span className="flex h-full w-full items-center justify-center bg-secondary/60 text-muted-foreground">
                      <Flower2 className="h-5 w-5 opacity-60" strokeWidth={1.4} />
                    </span>
                  ) : (
                    <img
                      src={thumbUrl}
                      alt={addon.featuredImage?.altText || addon.title}
                      loading="lazy"
                      onError={() =>
                        setBrokenThumbs((prev) => ({ ...prev, [thumbUrl]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                    />
                  )}
                </div>

                {/* Product info + View details link */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-x-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setQuickViewAddonId(addon.id);
                      }}
                      className="min-w-0 truncate text-left text-[14px] font-medium text-foreground transition-colors group-hover:text-terracotta cursor-pointer focus-visible:outline-none focus-visible:underline"
                    >
                      {addon.title}
                    </button>
                    <span className="shrink-0 whitespace-nowrap text-[13px] font-medium tabular-nums text-terracotta">
                      +{formatMoney(addon.variants[0].price)}
                    </span>
                  </div>

                  <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-muted-foreground sm:text-[13px]">
                    {addon.subtitle}
                  </p>

                  <span className="mt-1.5 inline-flex items-center text-[11.5px] font-medium tracking-[0.04em] text-muted-foreground underline decoration-border underline-offset-4 transition-colors group-hover:text-foreground group-hover:decoration-foreground/50">
                    {t('addons.viewDetails')}
                  </span>
                </div>
              </div>

              {/* Add / Remove button (stops propagation so it only toggles bag) */}
              <Button
                variant="outline"
                size="sm"
                aria-pressed={isSelected}
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleAddon(addon);
                }}
                className={cn(
                  'h-8 min-w-[76px] shrink-0 px-3 text-[11px] uppercase tracking-[0.08em] transition-colors',
                  isSelected &&
                    'border-botanical/40 bg-background/90 text-botanical hover:border-foreground/30 hover:bg-background hover:text-foreground',
                )}
              >
                {isSelected ? (
                  <>
                    <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                    <span>{t('addons.addedShort')}</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.7} />
                    <span>{t('addShort')}</span>
                  </>
                )}
              </Button>
            </div>
          );
        })}
      </div>

      <AddonQuickViewModal
        addon={quickViewAddon}
        open={Boolean(quickViewAddon)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setQuickViewAddonId(null);
        }}
        isSelected={
          quickViewAddon ? cartLineByAddonId.has(quickViewAddon.id) : false
        }
        onToggleAddon={handleToggleAddon}
      />
    </div>
  );
}
