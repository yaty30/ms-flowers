import { useTranslation } from 'react-i18next';
import React from 'react';
import { Scissors, Droplets, Sun, Leaf } from 'lucide-react';
import { assetUrl } from '@/lib/utils';

const CARE_STEPS = [
  { icon: Scissors, titleKey: 'trim', descKey: 'trimText' },
  { icon: Droplets, titleKey: 'waterDaily', descKey: 'waterDailyText' },
  { icon: Sun, titleKey: 'light', descKey: 'lightText' },
  { icon: Leaf, titleKey: 'removeLeaves', descKey: 'removeLeavesText' },
];

export default function CareGuide() {
  const { t } = useTranslation();

  return (
    <section
      id="care-guide"
      className="scroll-mt-[72px] border-t border-border bg-secondary py-10 md:py-16 lg:py-20"
    >
      <div className="page-container">
        <div className="grid grid-cols-1 items-center gap-8 md:gap-12 lg:grid-cols-[minmax(0,45fr)_minmax(0,55fr)] lg:gap-14 xl:gap-16">
          {/* Left: Editorial flower-care photograph (45%) */}
          <div className="aspect-[3/4] overflow-hidden rounded-[10px] bg-studio">
            <img
              src={assetUrl('/images/unboxing/care.jpg')}
              alt={t('careTitle')}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>

          {/* Right: Intimate editorial care instructions (55%) */}
          <div className="flex flex-col">
            <div className="mb-2 text-[12px] font-medium uppercase tracking-[0.14em] text-terracotta">
              {t('craft')}
            </div>
            <h2 className="mb-3 font-serif text-[30px] font-normal leading-[1.2] tracking-[-0.01em] text-foreground md:text-[36px]">
              {t('careTitle')}
            </h2>
            <p className="mb-8 max-w-[540px] text-[14px] leading-[1.75] text-muted-foreground md:text-[15px]">
              {t('careIntro')}
            </p>

            <ul className="divide-y divide-border border-y border-border">
              {CARE_STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <li
                    key={step.titleKey}
                    className="flex items-start gap-4 py-5 first:pt-5 last:pb-5"
                  >
                    <span
                      className="mt-0.5 shrink-0 text-botanical"
                      aria-hidden="true"
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.5} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="mb-1 font-serif text-[19px] font-normal leading-snug text-foreground md:text-[21px]">
                        {t(step.titleKey)}
                      </h3>
                      <p className="text-[14px] leading-[1.75] text-muted-foreground md:text-[15px]">
                        {t(step.descKey)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
