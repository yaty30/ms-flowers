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
              className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
            />
          )}
        </Link>

        {/* Restrained top controls */}
        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between">
          <Badge variant="glass">{product.metafields.badge}</Badge>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(product.id);
            }}
            aria-label={isSaved ? t('unsave') : t('save')}
            className={cn(
              'pointer-events-auto grid h-9 w-9 place-items-center rounded-full bg-background/85 text-muted-foreground backdrop-blur-md transition-colors duration-150 hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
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

        {/* Minimal warm-ivory angle selector (bottom-center, zero layout shift) */}
        {images.length > 1 && (
          <div
            className="absolute inset-x-3 bottom-3 flex justify-center"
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
      <div className="flex flex-1 flex-col pt-3.5">
        {/* 1. Colour palette swatches */}
        <div className="mb-2 flex items-center gap-1.5" aria-label={t('palette')}>
          {product.metafields.palette.map((color, idx) => (
            <span
              key={idx}
              className="h-2.5 w-2.5 rounded-full border border-foreground/15"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>

        {/* 2. Product name (22-24px serif) & price (14-16px medium) aligned horizontally */}
        <div className="mb-1 flex items-baseline justify-between gap-3">
          <h3 className="font-serif text-[23px] font-normal leading-snug text-foreground">
            <Link
              to={url}
              className="transition-colors duration-150 hover:text-terracotta"
            >
              {product.title}
            </Link>
          </h3>
          <span className="shrink-0 font-sans text-[15px] font-medium tabular-nums text-foreground">
            {formatMoney(product.priceRange.minVariantPrice)}
          </span>
        </div>

        {/* 3. Short floral composition description (12-14px sans) */}
        <p className="mb-3.5 flex-1 text-[13px] leading-relaxed text-muted-foreground">
          {product.subtitle}
        </p>

        {/* 4. Refined understated Add to Bag action */}
        <button
          type="button"
          onClick={() => onQuickAdd(product)}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-border bg-transparent text-[12px] font-medium uppercase tracking-[0.1em] text-foreground transition-colors duration-150 hover:border-foreground hover:bg-primary hover:text-primary-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.6} />
          <span>{t('add')}</span>
        </button>
      </div>
    </article>
  );
}
