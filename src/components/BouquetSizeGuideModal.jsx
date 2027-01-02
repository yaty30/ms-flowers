import React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { useTranslation } from 'react-i18next';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

function parseDimensions(raw = '') {
  const match = String(raw).match(/(\d+)\D+(\d+)/);
  if (!match) return { w: 38, h: 52 };
  return { w: Number(match[1]), h: Number(match[2]) };
}

function SilhouetteFigure({ scale = 1, active = false }) {
  return (
    <svg
      viewBox="0 0 180 230"
      className="mx-auto h-[176px] w-auto sm:h-[200px]"
      aria-hidden="true"
    >
      {/* Subtle studio baseline */}
      <line
        x1="26"
        y1="220"
        x2="154"
        y2="220"
        stroke="#D8D0C3"
        strokeWidth="1"
      />

      {/* Minimalist 165 cm human upper-body silhouette */}
      <g fill="#E8E2D7" stroke="#C5BCB0" strokeWidth="1.2">
        {/* Head */}
        <circle cx="90" cy="40" r="18" />
        {/* Neck */}
        <path d="M83 57 L83 68 L97 68 L97 57 Z" stroke="none" />
        {/* Shoulders & torso */}
        <path d="M50 86 C52 72 68 67 83 67 L97 67 C112 67 128 72 130 86 L138 150 C138 156 132 160 126 158 L122 146 L124 220 L56 220 L58 146 L54 158 C48 160 42 156 42 150 Z" />
      </g>

      {/* Bouquet held naturally at torso height, scaled by tier */}
      <g transform={`translate(90 156) scale(${scale})`}>
        {/* Soft drop shadow against torso */}
        <ellipse cx="0" cy="20" rx="28" ry="6" fill="#30382E" opacity="0.08" />

        {/* Architectural matte paper wrap */}
        <path
          d="M-40 -52 L-14 2 L-16 28 L16 28 L14 2 L40 -52 L0 -30 Z"
          fill={active ? '#EFE5DA' : '#EAE2D6'}
          stroke={active ? '#A87560' : '#C9BFA9'}
          strokeWidth="1.2"
        />
        <path d="M-40 -52 L12 2 L-14 2 Z" fill="#F7F1E8" opacity="0.85" />
        <path d="M40 -52 L-12 2 L14 2 Z" fill="#E3D7C8" opacity="0.85" />

        {/* Layered seasonal blooms */}
        <circle cx="-18" cy="-48" r="11" fill="#E8B8C0" />
        <circle cx="0" cy="-58" r="12.5" fill="#F6EFE6" stroke="#DCCFBE" strokeWidth="0.8" />
        <circle cx="19" cy="-49" r="11" fill="#E4AEB8" />
        <circle cx="-8" cy="-38" r="9.5" fill="#F0C7CE" />
        <circle cx="10" cy="-38" r="9.5" fill="#F5E5DA" />
        <circle cx="0" cy="-44" r="9" fill="#EABBC4" />

        {/* Botanical foliage accents */}
        <ellipse cx="-27" cy="-58" rx="4.5" ry="9" transform="rotate(-24 -27 -58)" fill="#8B9982" />
        <ellipse cx="28" cy="-57" rx="4.5" ry="9" transform="rotate(24 28 -57)" fill="#8B9982" />
        <ellipse cx="-14" cy="-64" rx="3.5" ry="7.5" transform="rotate(-12 -14 -64)" fill="#A1AE97" />
        <ellipse cx="14" cy="-63" rx="3.5" ry="7.5" transform="rotate(14 14 -63)" fill="#A1AE97" />

        {/* Satin ribbon bow */}
        <path
          d="M-14 3 Q-28 -5 -22 10 Q-16 14 0 3 Q28 -5 22 10 Q16 14 0 3"
          stroke="#3D493B"
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M-2 4 L-9 22 M2 4 L8 21"
          stroke="#3D493B"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export default function BouquetSizeGuideModal({
  open,
  onOpenChange,
  dimensions,
  variants = [],
  selectedVariantId,
  onSelectVariant,
}) {
  const { t } = useTranslation();
  const base = parseDimensions(dimensions);
  const deluxe = {
    w: Math.round(base.w * 1.2),
    h: Math.round(base.h * 1.12),
  };

  const tiers = [
    {
      key: 'standard',
      variant: variants[0],
      title: t('standard'),
      subtitle: t('pictured'),
      dims: t('dimensions', { width: base.w, height: base.h }),
      note: t('sizeReference.standardNote'),
      scale: 0.78,
    },
    {
      key: 'deluxe',
      variant: variants[1],
      title: t('deluxe'),
      subtitle: t('fuller'),
      dims: t('dimensions', { width: deluxe.w, height: deluxe.h }),
      note: t('sizeReference.deluxeNote'),
      scale: 0.96,
    },
  ];

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="addon-quickview-overlay fixed inset-0 z-50 bg-foreground/40 backdrop-blur-[2px]" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className={cn(
            'addon-quickview-dialog fixed z-50 flex flex-col overflow-hidden bg-background text-foreground shadow-[0_24px_64px_-16px_rgba(32,36,30,0.28)] focus:outline-none',
            'inset-x-0 bottom-0 max-h-[90dvh] rounded-t-[20px] border-t border-border',
            'md:inset-auto md:left-1/2 md:top-1/2 md:w-[min(700px,calc(100vw-2.5rem))] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-[14px] md:border md:border-border',
          )}
        >
          {/* Mobile sheet drag handle */}
          <div className="flex shrink-0 justify-center pt-2.5 pb-1 md:hidden">
            <span className="h-1 w-10 rounded-full bg-border" />
          </div>

          <DialogPrimitive.Close
            aria-label={t('close')}
            className="absolute right-3.5 top-3.5 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border/70 bg-background/85 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:right-4 md:top-4"
          >
            <X className="h-4 w-4" strokeWidth={1.6} />
          </DialogPrimitive.Close>

          <div className="overflow-y-auto px-5 pb-6 pt-3 md:p-8">
            <div className="pr-8">
              <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-terracotta">
                {t('sizeReference.eyebrow')}
              </div>
              <DialogPrimitive.Title className="mt-1 font-serif text-[26px] font-normal leading-[1.2] text-foreground md:text-[30px]">
                {t('sizeReference.title')}
              </DialogPrimitive.Title>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
                {t('sizeReference.subtitle')}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3.5 sm:gap-5">
              {tiers.map((tier) => {
                const isSelected =
                  tier.variant && tier.variant.id === selectedVariantId;
                const isUnavailable = tier.variant?.availableForSale === false;
                return (
                  <button
                    key={tier.key}
                    type="button"
                    disabled={!tier.variant || isUnavailable}
                    onClick={() => {
                      if (tier.variant && onSelectVariant) {
                        onSelectVariant(tier.variant.id);
                      }
                    }}
                    className={cn(
                      'flex flex-col rounded-[10px] border px-3.5 py-4 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-5 sm:py-5',
                      isSelected
                        ? 'border-botanical/50 bg-secondary/60 ring-1 ring-botanical/20'
                        : 'border-border/80 bg-card hover:border-foreground/30',
                      (!tier.variant || isUnavailable)
                        ? 'cursor-default opacity-75'
                        : 'cursor-pointer',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif text-[19px] font-normal text-foreground sm:text-[21px]">
                        {tier.title}
                      </span>
                      {isSelected && (
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-botanical text-primary-foreground">
                          <Check className="h-3 w-3" strokeWidth={2} />
                        </span>
                      )}
                    </div>
                    <span className="mt-0.5 text-[12px] text-terracotta">
                      {tier.subtitle}
                    </span>

                    <div className="my-3">
                      <SilhouetteFigure scale={tier.scale} active={isSelected} />
                    </div>

                    <div className="border-t border-border/70 pt-3">
                      <div className="text-[12.5px] font-medium tabular-nums text-foreground">
                        {tier.dims}
                      </div>
                      <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                        {tier.note}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="mt-4 text-center text-[12px] leading-relaxed text-muted-foreground">
              {t('sizeReference.scaleFootnote')}
            </p>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
