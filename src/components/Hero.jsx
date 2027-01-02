import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { HERO_CAMPAIGN } from '@/config/heroCampaign';
import { Button } from '@/components/ui/button';
import BouquetImage from './BouquetImage';

export default function Hero({
  featuredProduct,
  campaign = HERO_CAMPAIGN,
}) {
  const { t, i18n } = useTranslation();

  if (!featuredProduct) return null;

  const images = featuredProduct.images || [];
  const primaryImage = featuredProduct.featuredImage || images[0];
  const productPath = `/products/${featuredProduct.handle}`;
  const collectionPath = campaign?.collectionId
    ? `/?collection=${encodeURIComponent(campaign.collectionId)}#collection`
    : '/#collection';

  const isEnglish = i18n.language?.startsWith('en');

  return (
    <section
      id="top"
      className="border-b border-border pt-4 pb-8 md:py-8 lg:py-8"
    >
      <div className="page-container">
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[minmax(0,45fr)_minmax(0,55fr)] md:gap-8 lg:gap-10 xl:gap-14">
          {/* Editorial Copy Column — below image on mobile, left 45% on tablet/desktop */}
          <div className="hero-fade-in order-2 md:order-1 md:pr-2">
            <p className="mb-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-olive md:mb-4">
              {t(campaign.copyKeys.eyebrow)}
            </p>

            <h1 className="mb-4 font-serif text-[clamp(2.15rem,4.3vw,3.85rem)] font-normal leading-[1.14] tracking-[-0.015em] text-foreground md:mb-5">
              <span className="block">{t(campaign.copyKeys.headlineLine1)}</span>
              <span
                className={
                  isEnglish
                    ? 'mt-1 block italic font-light text-botanical'
                    : 'mt-1.5 block font-light text-botanical'
                }
              >
                {t(campaign.copyKeys.headlineLine2)}
              </span>
            </h1>

            <p className="mb-7 max-w-[440px] text-[15px] leading-[1.75] text-muted-foreground md:mb-8 md:text-[16px]">
              {t(campaign.copyKeys.description)}
            </p>

            <div>
              <Button
                asChild
                size="lg"
                className="h-12 w-full bg-botanical px-7 text-[12.5px] font-medium uppercase tracking-[0.12em] text-primary-foreground transition-colors duration-150 hover:bg-botanical/90 sm:w-auto"
              >
                <Link to={collectionPath}>
                  <span>{t(campaign.copyKeys.cta)}</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                </Link>
              </Button>
            </div>
          </div>

          {/* Photography Column — above copy on mobile, right 55% on tablet/desktop */}
          <div className="hero-fade-in order-1 mx-auto w-full max-w-[460px] md:order-2 md:ml-auto md:mr-0 md:max-w-[440px] lg:max-w-[520px] xl:max-w-[560px] 2xl:max-w-[640px]">
            <Link
              to={productPath}
              aria-label={`${t('viewFeatured')}: ${featuredProduct.title}`}
              className="group block overflow-hidden rounded-[10px] bg-studio focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden">
                {primaryImage && (
                  <BouquetImage
                    images={[primaryImage]}
                    active={primaryImage}
                    priority
                    className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                  />
                )}
              </div>
            </Link>

            <div className="mt-3 flex items-center justify-end px-0.5">
              <Link
                to={productPath}
                className="inline-flex items-center gap-1.5 font-serif text-[16px] font-normal text-foreground/85 transition-colors duration-150 hover:text-botanical focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-[17px]"
              >
                <span>{featuredProduct.title}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5"
                  strokeWidth={1.5}
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
