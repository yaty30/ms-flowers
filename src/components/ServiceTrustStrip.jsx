import { useTranslation } from 'react-i18next';
import React from 'react';
import { Flower2, Palette, Truck, ShieldCheck } from 'lucide-react';

const PILLARS = [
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
      className="bg-botanical py-12 text-[#f8f5ef] md:py-16 lg:py-20"
    >
      <div className="page-container">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.titleKey}
                className="flex flex-col items-start gap-3"
              >
                <Icon
                  className="h-[26px] w-[26px] text-[#eeeae1]"
                  strokeWidth={1.35}
                  aria-hidden="true"
                />
                <h3 className="font-serif text-[20px] font-normal leading-snug text-[#f8f5ef] md:text-[22px]">
                  {t(pillar.titleKey)}
                </h3>
                <p className="text-[14px] leading-[1.7] text-[#f8f5ef]/80">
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
