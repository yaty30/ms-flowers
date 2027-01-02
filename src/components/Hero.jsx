import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { HERO_CAMPAIGN } from '@/config/heroCampaign';
import { Button } from '@/components/ui/button';

export default function Hero({ campaign = HERO_CAMPAIGN }) {
  const { t, i18n } = useTranslation();

  const collectionPath = campaign?.collectionId
    ? `/?collection=${encodeURIComponent(campaign.collectionId)}#collection`
    : '/#collection';

  const bannerSrc = `${import.meta.env.BASE_URL}${(
    campaign?.bannerImage || '/images/hero/banner.jpg'
  ).replace(/^\//, '')}`;

  const isEnglish = i18n.language?.startsWith('en');

  return (
    <section
      id="top"
      className="relative scroll-mt-[68px] overflow-hidden border-b border-border bg-background md:bg-[#f9eceb] lg:scroll-mt-[72px]"
    >
      {/* Mobile: clean 4:3 framing of the hand-held bouquet above full-width cream copy */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f9eceb] sm:aspect-[3/2] md:hidden">
        <img
          src={bannerSrc}
          alt={t(campaign.copyKeys.bannerAlt)}
          fetchPriority="high"
          className="h-full w-full object-cover object-[74%_center]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-background via-background/40 to-transparent" />
      </div>

      {/* Tablet / Desktop: tall full-viewport editorial banner with zero vertical cropping */}
      <div className="pointer-events-none absolute inset-0 hidden md:block">
        <img
          src={bannerSrc}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="h-full w-full object-cover object-right xl:object-contain xl:object-right"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#f9eceb] via-[#f9eceb]/55 via-35% to-transparent" />
      </div>

      {/* Left-aligned editorial copy */}
      <div className="relative z-10 w-full bg-background md:bg-transparent">
        <div className="page-container flex items-center py-7 md:min-h-[600px] md:py-16 lg:min-h-[min(calc(100dvh-72px),860px)] xl:min-h-[min(calc(100dvh-72px),900px)]">
          <div className="hero-fade-in max-w-[440px] lg:max-w-[500px]">
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.2em] text-olive md:mb-4">
              {t(campaign.copyKeys.eyebrow)}
            </p>

            <h1 className="mb-4 font-serif text-[clamp(2.15rem,4.4vw,4.1rem)] font-normal leading-[1.12] tracking-[-0.015em] text-foreground md:mb-5">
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

            <p className="mb-6 max-w-[410px] text-[15px] leading-[1.75] text-foreground/80 md:mb-8 md:text-[16px]">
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
        </div>
      </div>
    </section>
  );
}
