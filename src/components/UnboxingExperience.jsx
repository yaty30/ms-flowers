import { useTranslation } from 'react-i18next';
import React from 'react';
import { assetUrl } from '@/lib/utils';

const UNBOXING_ITEMS = [
  {
    num: '01',
    image: '/images/unboxing/packaging.jpg',
    titleKey: 'unboxingWrapTitle',
    descKey: 'unboxingWrapDesc',
  },
  {
    num: '02',
    image: '/images/unboxing/card.jpg',
    titleKey: 'unboxingCardTitle',
    descKey: 'unboxingCardDesc',
  },
  {
    num: '03',
    image: '/images/unboxing/care.jpg',
    titleKey: 'unboxingCareTitle',
    descKey: 'unboxingCareDesc',
  },
];

export default function UnboxingExperience() {
  const { t } = useTranslation();

  return (
    <section className="border-t border-border py-14 md:py-20">
      <div className="page-container">
        <div className="mb-10 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <div className="mb-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-terracotta">
              {t('unboxingEyebrow')}
            </div>
            <h2 className="font-serif text-[32px] font-normal leading-[1.15] tracking-[-0.01em] md:text-[38px]">
              {t('unboxingTitle')}
            </h2>
          </div>
          <p className="max-w-[420px] text-[13px] leading-relaxed text-muted-foreground">
            {t('unboxingIntro')}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-3 lg:gap-x-8">
          {UNBOXING_ITEMS.map((item) => (
            <article key={item.num} className="group flex flex-col">
              <div className="aspect-[3/4] overflow-hidden rounded-[10px] bg-studio">
                <img
                  src={assetUrl(item.image)}
                  alt={t(item.titleKey)}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="pt-4">
                <div className="mb-1 text-[11px] font-medium tracking-[0.14em] text-terracotta">
                  {item.num}
                </div>
                <h3 className="mb-1.5 font-serif text-[22px] font-normal leading-snug text-foreground">
                  {t(item.titleKey)}
                </h3>
                <p className="text-[13px] leading-relaxed text-muted-foreground">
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
