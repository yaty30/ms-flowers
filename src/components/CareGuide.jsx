import { useTranslation } from 'react-i18next';
import React from 'react';
import { Scissors, Droplets, Sun, Sparkles } from 'lucide-react';

const CARE_TIPS = [
  { num: '01', icon: Scissors, title: 'trim', desc: 'trimText' },
  { num: '02', icon: Droplets, title: 'water', desc: 'waterText' },
  { num: '03', icon: Sun, title: 'light', desc: 'lightText' },
  { num: '04', icon: Sparkles, title: 'wrapped', desc: 'wrappedText' },
];

export default function CareGuide() {
  const { t } = useTranslation();
  return (
    <section
      id="care-guide"
      className="border-t border-border bg-secondary/55 py-14 md:py-20"
    >
      <div className="page-container">
        <div className="mb-10 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <div className="mb-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-terracotta">
              {t('craft')}
            </div>
            <h2 className="font-serif text-[32px] font-normal leading-[1.15] tracking-[-0.01em] md:text-[38px]">
              {t('careTitle')}
            </h2>
          </div>
          <p className="max-w-[420px] text-[13px] leading-relaxed text-muted-foreground">
            {t('careIntro')}
          </p>
        </div>

        <div className="grid grid-cols-1 divide-y divide-border border-y border-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {CARE_TIPS.map((tip) => {
            const Icon = tip.icon;
            return (
              <div
                key={tip.title}
                className="flex flex-col py-6 sm:p-6 lg:px-7 lg:py-8"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="font-serif text-lg font-normal italic text-terracotta">
                    {tip.num}
                  </span>
                  <Icon
                    className="h-4 w-4 text-olive"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mb-2 font-serif text-[21px] font-normal text-foreground">
                  {t(tip.title)}
                </h3>
                <p className="text-[13px] leading-relaxed text-muted-foreground">
                  {t(tip.desc)}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
