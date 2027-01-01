import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import BouquetImage from './BouquetImage';
import React from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatMoney } from '@/lib/commerce';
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
              className="h-full w-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
            />
          )}
        </Link>

        {/* Restrained top controls */}
        <div className="pointer-events-none absolute inset-x-2 top-2 flex items-center justify-between sm:inset-x-3 sm:top-3">
          <Badge variant="glass" className="max-w-[70%] truncate text-[9.5px] sm:max-w-none sm:text-[10px]">
            {product.metafields.badge}
          </Badge>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(product.id);
            }}
            aria-label={isSaved ? t('unsave') : t('save')}
            className={cn(
              'pointer-events-auto grid h-8 w-8 place-items-center rounded-full bg-background/85 text-muted-foreground backdrop-blur-md transition-colors duration-150 hover:text-foreground sm:h-9 sm:w-9 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              isSaved && 'text-terracotta',
            )}
          >
            <Heart
              className="h-[15px] w-[15px] sm:h-[16px] sm:w-[16px]"
              strokeWidth={1.6}
              fill={isSaved ? 'currentColor' : 'none'}
            />
          </button>
        </div>

        {/* Minimal warm-ivory angle selector (shown from sm+ so 2-col mobile photography stays unobstructed) */}
        {images.length > 1 && (
          <div
            className="absolute inset-x-3 bottom-3 hidden justify-center sm:flex"
            onClick={(e) => e.stopPropagation()}
          >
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

        {/* 2. Product name & price */}
        <div className="mb-1 flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
          <h3 className="line-clamp-2 font-serif text-[16px] font-normal leading-snug text-foreground sm:text-[23px]">
            <Link
              to={url}
              className="transition-colors duration-150 hover:text-terracotta"
            >
              {product.title}
            </Link>
          </h3>
          <span className="shrink-0 font-sans text-[13px] font-medium tabular-nums text-foreground sm:text-[15px]">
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
          onClick={() => onQuickAdd(product)}
          className="hidden h-10 w-full items-center justify-center gap-2 rounded-full border border-border bg-transparent text-[12px] font-medium uppercase tracking-[0.1em] text-foreground transition-colors duration-150 hover:border-foreground hover:bg-primary hover:text-primary-foreground sm:inline-flex cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.6} />
          <span>{t('add')}</span>
        </button>
      </div>
    </article>
  );
}
