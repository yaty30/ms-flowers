import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import BouquetImage from './BouquetImage';
import React from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatMoney } from '@/lib/commerce';
import { getProductAvailability } from '@/lib/availability';
import { cn } from '@/lib/utils';

export default function ProductCard({
  product,
  isSaved,
  onToggleSave,
  onQuickAdd,
  activeAngle = product.images?.[0]?.angle || 'front',
  onAngleChange,
}) {
  const { t } = useTranslation();
  const url = '/products/' + encodeURIComponent(product.handle);
  const images = product.images || [];
  const currentImage =
    images.find((img) => img.angle === activeAngle) || product.featuredImage;

  const isGalerieBadge =
    product.collection === 'la-collection-galerie' ||
    product.metafields?.badge === 'La Collection Galerie';
  const availability = getProductAvailability(product);
  const isUnavailable = availability !== 'available';

  return (
    <article className="group flex flex-col">
      {/* Photography sits directly on page background (#F8F5F0), 3:4, subtle 10px radius */}
      <div className="relative aspect-[3/4] overflow-hidden rounded-[10px] bg-studio">
        <Link to={url} className="absolute inset-0" aria-label={product.title}>
          {currentImage && (
            <BouquetImage
              images={images}
              active={currentImage}
              loading="lazy"
              className={cn(
                'h-full w-full object-contain object-center transition-transform duration-300 ease-out',
                isUnavailable ? 'opacity-70 grayscale-[18%]' : 'group-hover:scale-[1.03]',
              )}
            />
          )}
        </Link>

        {/* Restrained top controls */}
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
          ) : (
            <Badge
              variant="glass"
              className="max-w-[calc(100%-48px)] truncate text-[10px] leading-tight"
            >
              {isGalerieBadge ? (
                <>
                  <span className="sm:hidden">{t('galerieBadgeShort')}</span>
                  <span className="hidden sm:inline">
                    {product.metafields.badge}
                  </span>
                </>
              ) : (
                product.metafields.badge
              )}
            </Badge>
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

        {/* Minimal warm-ivory angle or colour-palette selector (shown from sm+ when handler provided) */}
        {images.length > 1 && onAngleChange && (
          <div
            className="absolute inset-x-3 bottom-3 hidden justify-center sm:flex"
            onClick={(e) => e.stopPropagation()}
          >
            {product.paletteOptions?.length > 0 ? (
              <div
                role="radiogroup"
                aria-label={t('choosePalette')}
                className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/88 px-2.5 py-1.5 backdrop-blur-md"
              >
                {product.paletteOptions.map((opt) => {
                  const active = activeAngle === opt.imageAngle;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      aria-label={opt.label}
                      title={opt.label}
                      onClick={() => onAngleChange(opt.imageAngle)}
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
              <Tabs value={activeAngle} onValueChange={onAngleChange}>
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

      {/* Clear editorial hierarchy below photograph */}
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

        {/* 2. Product name & price consistently stacked and aligned across sibling cards */}
        <div className="mb-1.5 flex flex-col gap-1">
          <h3 className="line-clamp-2 min-h-[2.6em] font-serif text-[16px] font-normal leading-[1.3] text-foreground sm:min-h-[2.5em] sm:text-[21px]">
            <Link
              to={url}
              className="transition-colors duration-150 hover:text-terracotta"
            >
              {product.title}
            </Link>
          </h3>
          <span className="font-sans text-[14px] font-medium tabular-nums text-foreground sm:text-[15px]">
            {formatMoney(product.priceRange.minVariantPrice)}
          </span>
        </div>

        {/* 3. Short floral composition description (shown from sm+) */}
        <p className="mb-3.5 hidden flex-1 text-[13px] leading-relaxed text-muted-foreground sm:block">
          {product.subtitle}
        </p>

        {/* 4. Refined understated Add to Bag action (shown from sm+) */}
        <button
          type="button"
          disabled={isUnavailable}
          onClick={() => onQuickAdd(product)}
          className={cn(
            'hidden h-11 w-full items-center justify-center gap-2 rounded-full border text-[12px] font-medium uppercase tracking-[0.1em] transition-colors duration-150 sm:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            isUnavailable
              ? 'border-border/70 bg-secondary/50 text-muted-foreground cursor-not-allowed'
              : 'border-border bg-transparent text-foreground hover:border-foreground hover:bg-primary hover:text-primary-foreground cursor-pointer',
          )}
        >
          {!isUnavailable && <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.6} />}
          <span>
            {availability === 'temporarily_unavailable'
              ? t('states.temporarilyUnavailable')
              : availability === 'sold_out'
                ? t('states.soldOut')
                : t('add')}
          </span>
        </button>
      </div>
    </article>
  );
}
