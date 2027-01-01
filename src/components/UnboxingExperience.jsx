import { useTranslation } from 'react-i18next';
import React from 'react';
import { assetUrl } from '@/lib/utils';

const UNBOXING_ITEMS = [
  {
    id: 'packaging',
    image: '/images/unboxing/packaging.jpg',
    titleKey: 'unboxingWrapTitle',
    descKey: 'unboxingWrapDesc',
  },
  {
    id: 'card',
    image: '/images/unboxing/card.jpg',
    titleKey: 'unboxingCardTitle',
    descKey: 'unboxingCardDesc',
  },
  {
    id: 'protection',
    image: '/images/bouquets/blush-and-sky/back.jpg',
    titleKey: 'unboxingProtectTitle',
    descKey: 'unboxingProtectDesc',
  },
];

export default function UnboxingExperience() {
  const { t } = useTranslation();

  return (
    <section
      id="unboxing"
      className="scroll-mt-[72px] border-t border-border py-10 md:py-16 lg:py-20"
    >
      <div className="page-container">
        <div className="mb-8 flex flex-col justify-between gap-4 md:mb-12 md:flex-row md:items-end">
          <div>
            <div className="mb-2 text-[12px] font-medium uppercase tracking-[0.14em] text-terracotta">
              {t('unboxingEyebrow')}
            </div>
            <h2 className="font-serif text-[30px] font-normal leading-[1.2] tracking-[-0.01em] text-foreground md:text-[36px]">
              {t('unboxingTitle')}
            </h2>
          </div>
          <p className="max-w-[460px] text-[14px] leading-[1.75] text-muted-foreground md:text-[15px]">
            {t('unboxingIntro')}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-3 lg:gap-x-8">
          {UNBOXING_ITEMS.map((item) => (
            <article key={item.id} className="group flex flex-col">
              <div className="aspect-[3/4] overflow-hidden rounded-[10px] bg-studio">
                <img
                  src={assetUrl(item.image)}
                  alt={t(item.titleKey)}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="pt-4 md:pt-5">
                <h3 className="mb-2 font-serif text-[20px] font-normal leading-snug text-foreground md:text-[22px]">
                  {t(item.titleKey)}
                </h3>
                <p className="text-[14px] leading-[1.75] text-muted-foreground md:text-[15px]">
                  {t(item.descKey)}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
