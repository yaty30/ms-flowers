import { useTranslation } from 'react-i18next';
import React from 'react';
import { Clock, Flower2, Palette, Truck, ShieldCheck } from 'lucide-react';

const PILLARS = [
  { icon: Clock, titleKey: 'trustSameDayTitle', descKey: 'trustSameDayDesc' },
  { icon: Flower2, titleKey: 'trustStemsTitle', descKey: 'trustStemsDesc' },
  { icon: Palette, titleKey: 'trustBespokeTitle', descKey: 'trustBespokeDesc' },
  { icon: Truck, titleKey: 'trustDeliveryTitle', descKey: 'trustDeliveryDesc' },
  {
    icon: ShieldCheck,
    titleKey: 'trustQualityTitle',
    descKey: 'trustQualityDesc',
  },
];

export default function ServiceTrustStrip() {
  const { t } = useTranslation();

  return (
    <section
      aria-label={t('trustLabel')}
      className="border-t border-border bg-background py-12 md:py-16"
    >
      <div className="page-container">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.titleKey}
                className="flex flex-col items-start gap-2"
              >
                <Icon
                  className="h-[18px] w-[18px] text-olive"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <h3 className="font-serif text-[19px] font-normal text-foreground">
                  {t(pillar.titleKey)}
                </h3>
                <p className="text-[12px] leading-relaxed text-muted-foreground">
                  {t(pillar.descKey)}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
