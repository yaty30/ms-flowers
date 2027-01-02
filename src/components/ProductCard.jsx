import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import BouquetImage from './BouquetImage';
import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatMoney } from '@/lib/commerce';
import { getProductAvailability } from '@/lib/availability';
import { cn } from '@/lib/utils';

const NOTABLE_BADGE_HANDLES = new Set([
  'florists-choice',
  'blush-and-sky',
  'frost-and-eucalyptus',
  'starry-sun',
]);

export default function ProductCard({
  product,
  isSaved,
  onToggleSave,
  activeAngle = product.images?.[0]?.angle || 'front',
  onAngleChange,
}) {
  const { t } = useTranslation();
  const [hovered, setHovered] = useState(false);
  const [manualAnglePicked, setManualAnglePicked] = useState(false);
  const url = '/products/' + encodeURIComponent(product.handle);
  const images = product.images || [];
  const secondaryImage =
    images.find((img) => img.angle === 'model') || images[1] || null;
  const displayAngle =
    hovered && !manualAnglePicked && secondaryImage
      ? secondaryImage.angle
      : activeAngle;
  const currentImage =
    images.find((img) => img.angle === displayAngle) || product.featuredImage;

  const availability = getProductAvailability(product);
  const isUnavailable = availability !== 'available';
  const showNotableBadge =
    !isUnavailable &&
    Boolean(product.metafields?.badge) &&
    NOTABLE_BADGE_HANDLES.has(product.handle);

  const minPrice = Number(product.priceRange?.minVariantPrice?.amount ?? 0);
  const maxPrice = Number(product.priceRange?.maxVariantPrice?.amount ?? minPrice);
  const formattedMin = formatMoney(product.priceRange.minVariantPrice);
  const priceText =
    maxPrice > minPrice ? t('fromPrice', { price: formattedMin }) : formattedMin;

  return (
    <article className="group flex flex-col">
      {/* Photography sits directly on page background (#F8F5F0), 3:4, subtle 10px radius */}
      <div
        className="relative aspect-[3/4] overflow-hidden rounded-[10px] bg-studio"
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') setHovered(true);
        }}
        onPointerLeave={() => {
          setHovered(false);
          setManualAnglePicked(false);
        }}
      >
        <Link to={url} className="absolute inset-0" aria-label={product.title}>
          {currentImage && (
            <BouquetImage
              images={images}
              active={currentImage}
              loading="lazy"
              className={cn(
                'h-full w-full object-contain object-center ease-out',
                secondaryImage
                  ? 'transition-opacity duration-150'
                  : 'transition-transform duration-200',
                isUnavailable
                  ? 'opacity-70 grayscale-[18%]'
                  : !secondaryImage && 'group-hover:scale-[1.02]',
              )}
            />
          )}
        </Link>

        {/* Restrained top controls — selective badges so photography stays calm */}
        <div className="pointer-events-none absolute inset-x-2 top-2 flex items-center justify-between gap-2 sm:inset-x-3 sm:top-3">
          {isUnavailable ? (
            <Badge
              variant="glass"
              className="max-w-[calc(100%-48px)] truncate border-foreground/20 bg-foreground/80 text-[10px] leading-tight text-background"
            >
              {availability === 'temporarily_unavailable'
                ? t('states.temporarilyUnavailable')
                : t('states.soldOut')}
            </Badge>
          ) : showNotableBadge ? (
            <Badge
              variant="glass"
              className="max-w-[calc(100%-48px)] truncate text-[10px] leading-tight"
            >
              {product.metafields.badge}
            </Badge>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(product.id);
            }}
            aria-label={isSaved ? t('unsave') : t('save')}
            className={cn(
              'pointer-events-auto grid h-11 w-11 shrink-0 place-items-center rounded-full bg-background/85 text-muted-foreground backdrop-blur-md transition-colors duration-150 hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              isSaved && 'text-terracotta',
            )}
          >
            <Heart
              className="h-[16px] w-[16px]"
              strokeWidth={1.6}
              fill={isSaved ? 'currentColor' : 'none'}
            />
          </button>
        </div>

        {/* Minimal warm-ivory angle (hover-revealed) or colour-palette selector */}
        {images.length > 1 && onAngleChange && (
          <div
            className={cn(
              'absolute inset-x-3 bottom-3 hidden justify-center transition-all duration-200 sm:flex',
              product.paletteOptions?.length > 0
                ? 'opacity-90 group-hover:opacity-100'
                : 'translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100',
            )}
            onClick={(e) => e.stopPropagation()}
          >
            {product.paletteOptions?.length > 0 ? (
              <div
                role="radiogroup"
                aria-label={t('choosePalette')}
                className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/88 px-2.5 py-1.5 backdrop-blur-md"
              >
                {product.paletteOptions.map((opt) => {
                  const active = displayAngle === opt.imageAngle;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      aria-label={opt.label}
                      title={opt.label}
                      onClick={() => {
                        setManualAnglePicked(true);
                        onAngleChange(opt.imageAngle);
                      }}
                      className={cn(
                        'h-4 w-4 rounded-full border transition-transform duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        active
                          ? 'scale-115 border-foreground ring-1 ring-foreground/25'
                          : 'border-foreground/20 hover:scale-105',
                      )}
                      style={{ backgroundColor: opt.swatches[0] }}
                    />
                  );
                })}
              </div>
            ) : (
              <Tabs
                value={displayAngle}
                onValueChange={(nextAngle) => {
                  setManualAnglePicked(true);
                  onAngleChange(nextAngle);
                }}
              >
                <TabsList
                  style={{ '--angle': images.indexOf(currentImage) }}
                  aria-label={t('angles', { name: product.title })}
                >
                  {images.map((img) => (
                    <TabsTrigger key={img.angle} value={img.angle}>
                      {t(img.angle, img.angle)}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            )}
          </div>
        )}
      </div>

      {/* Quiet gallery hierarchy below photograph */}
      <div className="flex flex-1 flex-col pt-2.5 sm:pt-3.5">
        {/* 1. Colour palette swatches (desktop/tablet) */}
        <div
          className="mb-2 hidden items-center gap-1.5 sm:flex"
          aria-label={t('palette')}
        >
          {product.metafields.palette.map((color, idx) => (
            <span
              key={idx}
              className="h-2.5 w-2.5 rounded-full border border-foreground/15"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>

        {/* 2. Editorial serif title, light 1-line subtitle, and tiered price */}
        <h3 className="line-clamp-2 font-serif text-[16px] font-normal leading-[1.3] text-foreground sm:text-[20px]">
          <Link
            to={url}
            className="transition-colors duration-150 hover:text-terracotta"
          >
            {product.title}
          </Link>
        </h3>

        {product.subtitle && (
          <p className="mt-1 hidden truncate text-[12.5px] leading-snug text-muted-foreground sm:block">
            {product.subtitle}
          </p>
        )}

        <span className="mt-1.5 font-sans text-[14px] font-medium tabular-nums text-foreground/90 sm:text-[14.5px]">
          {priceText}
        </span>
      </div>
    </article>
  );
}
