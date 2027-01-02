import { useTranslation } from 'react-i18next';
import BouquetImage from './BouquetImage';
import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function Hero({
  featuredProduct,
  productCount = 6,
  angle = featuredProduct?.images?.[0]?.angle || 'front',
  onAngleChange,
  onInspectFeatured,
}) {
  const { t } = useTranslation();
  const images = featuredProduct?.images || [];
  const activeImage =
    images.find((img) => img.angle === angle) || featuredProduct?.featuredImage;

  if (!featuredProduct) return null;

  return (
    <section id="top" className="border-b border-border py-7 md:py-10 lg:py-12">
      <div className="page-container">
        <div className="grid grid-cols-1 items-center gap-7 md:gap-9 lg:grid-cols-[1fr_0.92fr] lg:gap-14">
          {/* Left Editorial Column */}
          <div>
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.16em] text-terracotta">
              {t('handwrapped')}
            </p>

            <h1 className="mb-4 font-serif text-[clamp(2.1rem,4.2vw,3.35rem)] font-normal leading-[1.15] tracking-[-0.01em] text-foreground">
              {t('headline')}{' '}
              <em className="whitespace-nowrap italic font-light text-olive">
                {t('emphasis')}
              </em>
            </h1>

            <p className="mb-7 max-w-[440px] text-[14px] leading-relaxed text-muted-foreground">
              {t('intro')}
            </p>

            <div className="flex flex-wrap items-center gap-3 lg:mb-12">
              <Button
                asChild
                size="lg"
                className="uppercase tracking-[0.12em]"
              >
                <a href="#collection">
                  {t('explore')} <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="hidden uppercase tracking-[0.12em] lg:inline-flex"
                onClick={() => onInspectFeatured(featuredProduct)}
              >
                {t('view')}
              </Button>
            </div>

            <div className="hidden max-w-[400px] grid-cols-3 gap-6 border-t border-border pt-6 lg:grid">
              <div>
                <div className="font-serif text-2xl font-normal leading-none">
                  {String(productCount).padStart(2, '0')}
                </div>
                <div className="mt-1.5 text-[11px] tracking-[0.08em] uppercase text-muted-foreground">
                  {t('designs')}
                </div>
              </div>
              <div>
                <div className="font-serif text-2xl font-normal leading-none">
                  {t('multiAngleStat')}
                </div>
                <div className="mt-1.5 text-[11px] tracking-[0.08em] uppercase text-muted-foreground">
                  {t('views')}
                </div>
              </div>
              <div>
                <div className="font-serif text-2xl font-normal leading-none">
                  {t('daily')}
                </div>
                <div className="mt-1.5 text-[11px] tracking-[0.08em] uppercase text-muted-foreground">
                  {t('fresh')}
                </div>
              </div>
            </div>
          </div>

          {/* Right Photography-Led Showcase (full 3:4 aspect ratio, no cropping) */}
          <div className="mx-auto w-full max-w-[460px] lg:ml-auto lg:mr-0 lg:max-w-[440px] xl:max-w-[470px]">
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[10px] bg-studio">
              <button
                type="button"
                aria-label={t('viewFeatured')}
                onClick={() => onInspectFeatured(featuredProduct)}
                className="block h-full w-full cursor-pointer"
              >
                {activeImage && (
                  <BouquetImage
                    images={images}
                    active={activeImage}
                    priority
                    className="h-full w-full object-cover transition-transform duration-300 ease-out hover:scale-[1.02]"
                  />
                )}
              </button>

              {images.length > 1 && (
                <div className="absolute inset-x-3 bottom-3.5 flex justify-center">
                  <Tabs value={angle} onValueChange={onAngleChange}>
                    <TabsList
                      style={{ '--angle': images.indexOf(activeImage) }}
                      aria-label={t('switchFeatured')}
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

            <div className="mt-3 flex items-baseline justify-between gap-4 px-0.5">
              <div>
                <span className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                  {t('featuredBouquet')}
                </span>
                <span className="mx-2 text-border">/</span>
                <button
                  type="button"
                  onClick={() => onInspectFeatured(featuredProduct)}
                  className="font-serif text-[20px] font-normal text-foreground transition-colors duration-150 hover:text-terracotta cursor-pointer"
                >
                  {featuredProduct.title}
                </button>
              </div>
              <span className="text-[13px] text-muted-foreground">
                {t('freshDaily')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
