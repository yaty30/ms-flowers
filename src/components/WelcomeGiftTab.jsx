import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Gift } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function WelcomeGiftTab({ visible, onClick }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const [footerVisible, setFooterVisible] = useState(false);
  const [heroVisible, setHeroVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;

    const footer = document.getElementById('studio');
    const hero = document.getElementById('top');
    const observers = [];

    if (footer) {
      const footerObserver = new IntersectionObserver(
        ([entry]) => setFooterVisible(entry.isIntersecting),
        { threshold: 0.05 },
      );
      footerObserver.observe(footer);
      observers.push(footerObserver);
    }

    if (hero) {
      const heroObserver = new IntersectionObserver(
        ([entry]) => setHeroVisible(entry.isIntersecting),
        { threshold: 0.15 },
      );
      heroObserver.observe(hero);
      observers.push(heroObserver);
    } else {
      setHeroVisible(false);
    }

    return () => observers.forEach((obs) => obs.disconnect());
  }, [pathname]);

  const show = visible && !footerVisible && !(isMobile && heroVisible);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={t('welcomeGift.tabLabel')}
      aria-hidden={!show}
      inert={!show || undefined}
      tabIndex={show ? 0 : -1}
      className={cn(
        // Mobile: 46x46 circular translucent frosted-glass gift button, 16px from left/bottom + safe area
        'fixed left-4 bottom-[calc(16px+env(safe-area-inset-bottom))] z-30 inline-flex h-[46px] w-[46px] items-center justify-center rounded-full border border-[rgba(48,56,46,0.14)] bg-[rgba(250,248,242,0.55)] text-[#30382E] shadow-[0_8px_24px_-6px_rgba(48,56,46,0.14),inset_0_1px_0_rgba(255,255,255,0.45)] backdrop-blur-[14px] transition-all duration-200 hover:bg-[rgba(250,248,242,0.75)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        // Desktop: translucent frosted-glass warm ivory tab
        'md:left-6 md:bottom-6 md:h-10 md:w-auto md:gap-2 md:rounded-[8px] md:border-[rgba(48,56,46,0.14)] md:bg-[rgba(250,248,242,0.55)] md:px-3.5 md:text-[12.5px] md:font-medium md:hover:bg-[rgba(250,248,242,0.75)]',
        show
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-2 opacity-0',
      )}
    >
      <Gift
        className="h-[21px] w-[21px] text-botanical md:h-3.5 md:w-3.5"
        strokeWidth={1.5}
      />
      <span className="hidden md:inline">{t('welcomeGift.tabLabel')}</span>
    </button>
  );
}
