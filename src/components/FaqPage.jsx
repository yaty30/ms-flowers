import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const FAQ_SECTIONS = [
  {
    id: 'ordering',
    titleKey: 'faqPage.sections.ordering.title',
    items: ['leadTime', 'sizes', 'greetingCard', 'customOrder'],
  },
  {
    id: 'delivery',
    titleKey: 'faqPage.sections.delivery.title',
    items: ['fees', 'timeSlots', 'pickup', 'changes'],
  },
  {
    id: 'care',
    titleKey: 'faqPage.sections.care.title',
    items: ['lifespan', 'variation', 'careTips', 'tracking'],
  },
];

function PlusMinusIcon({ open }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative inline-flex h-4 w-4 shrink-0 items-center justify-center transition-colors duration-200',
        open ? 'text-botanical' : 'text-muted-foreground',
      )}
    >
      {/* Horizontal bar (always visible) */}
      <span className="absolute h-[1.25px] w-3.5 rounded-full bg-current" />
      {/* Vertical bar (collapses smoothly into minus when open) */}
      <span
        className={cn(
          'absolute h-3.5 w-[1.25px] rounded-full bg-current transition-all duration-200 ease-out',
          open ? 'rotate-90 scale-y-0 opacity-0' : 'rotate-0 scale-y-100 opacity-100',
        )}
      />
    </span>
  );
}

function FaqItem({ id, question, answer, open, onToggle }) {
  return (
    <div className="border-b border-border">
      <button
        type="button"
        id={`faq-trigger-${id}`}
        aria-expanded={open}
        aria-controls={`faq-panel-${id}`}
        onClick={onToggle}
        className="group flex min-h-[56px] w-full items-center justify-between gap-5 py-4.5 text-left text-[15px] font-medium leading-[1.55] text-foreground transition-colors duration-150 hover:text-botanical cursor-pointer focus:outline-none focus-visible:rounded-[4px] focus-visible:ring-1 focus-visible:ring-botanical/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background"
      >
        <span>{question}</span>
        <PlusMinusIcon open={open} />
      </button>
      <div
        id={`faq-panel-${id}`}
        role="region"
        aria-labelledby={`faq-trigger-${id}`}
        aria-hidden={!open}
        inert={!open || undefined}
        className={cn(
          'grid transition-[grid-template-rows] duration-250 ease-out',
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div className="overflow-hidden">
          <p
            className={cn(
              'pb-5 pr-7 text-[14.5px] leading-[1.82] text-muted-foreground transition-opacity duration-200 ease-out',
              open ? 'opacity-100' : 'opacity-0',
            )}
          >
            {answer}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function FaqPage() {
  const { t } = useTranslation();
  const [openKey, setOpenKey] = useState('ordering.leadTime');

  const handleToggle = (key) => {
    setOpenKey((prev) => (prev === key ? null : key));
  };

  return (
    <main className="py-12 md:py-16 lg:py-20">
      <div className="page-container">
        <div className="mx-auto max-w-[1080px]">
          {/* Centered Typographic Header */}
          <header className="mx-auto max-w-[660px] text-center">
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.2em] text-olive">
              {t('faqPage.eyebrow')}
            </p>
            <h1 className="font-serif text-[clamp(2rem,3.8vw,3.1rem)] font-normal leading-[1.2] tracking-[-0.015em] text-foreground">
              {t('faqPage.title')}
            </h1>
            <p className="mx-auto mt-4 max-w-[540px] text-[15px] leading-[1.8] text-muted-foreground">
              {t('faqPage.subtitle')}
            </p>
          </header>

          {/* 3 Categorised Independent 2-Column Vertical Accordion Stacks */}
          <div className="mt-12 space-y-14 md:mt-16 md:space-y-16">
            {FAQ_SECTIONS.map((section) => {
              const midpoint = Math.ceil(section.items.length / 2);
              const leftItems = section.items.slice(0, midpoint);
              const rightItems = section.items.slice(midpoint);

              const renderItem = (itemKey) => {
                const fullKey = `${section.id}.${itemKey}`;
                return (
                  <FaqItem
                    key={fullKey}
                    id={`${section.id}-${itemKey}`}
                    question={t(
                      `faqPage.sections.${section.id}.items.${itemKey}.q`,
                    )}
                    answer={t(
                      `faqPage.sections.${section.id}.items.${itemKey}.a`,
                    )}
                    open={openKey === fullKey}
                    onToggle={() => handleToggle(fullKey)}
                  />
                );
              };

              return (
                <section
                  key={section.id}
                  aria-labelledby={`faq-sec-${section.id}`}
                >
                  <h2
                    id={`faq-sec-${section.id}`}
                    className="mb-6 font-serif text-[24px] font-normal leading-[1.25] text-foreground md:mb-8 md:text-center md:text-[28px]"
                  >
                    {t(section.titleKey)}
                  </h2>

                  <div className="grid grid-cols-1 items-start md:grid-cols-2 md:gap-x-12 lg:gap-x-16">
                    <div className="border-t border-border">
                      {leftItems.map(renderItem)}
                    </div>
                    <div className="md:border-t md:border-border">
                      {rightItems.map(renderItem)}
                    </div>
                  </div>
                </section>
              );
            })}
          </div>

          {/* Quiet Consultation Handoff */}
          <section className="mt-14 border-t border-border pt-10 text-center md:mt-20 md:pt-14">
            <h2 className="font-serif text-[24px] font-normal text-foreground md:text-[28px]">
              {t('faqPage.stillNeedHelpTitle')}
            </h2>
            <p className="mx-auto mt-2.5 max-w-[460px] text-[14.5px] leading-[1.8] text-muted-foreground">
              {t('faqPage.stillNeedHelpBody')}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-6">
              <Link
                to="/contact"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-[13.5px] font-medium uppercase tracking-[0.12em] text-foreground underline decoration-foreground/35 underline-offset-4 transition-colors hover:text-botanical focus:outline-none focus-visible:rounded-[4px] focus-visible:ring-1 focus-visible:ring-botanical/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                <span>{t('contactPage.navLabel')}</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
              </Link>
              <Link
                to="/track-order"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-[13.5px] font-medium uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground focus:outline-none focus-visible:rounded-[4px] focus-visible:ring-1 focus-visible:ring-botanical/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                <span>{t('trackOrder')}</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
