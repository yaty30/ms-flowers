import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUp } from 'lucide-react';
import { cn } from '@/lib/utils';

const DEFAULT_SCROLL_THRESHOLD = 420;

export default function BackToTopButton({ hidden = false, raisedOnMobile = false }) {
  const { t } = useTranslation();
  const [scrolledPast, setScrolledPast] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    let ticking = false;
    const update = () => {
      const heroEl = document.getElementById('top');
      const threshold = heroEl
        ? Math.max(DEFAULT_SCROLL_THRESHOLD, Math.round(heroEl.offsetHeight * 0.85))
        : DEFAULT_SCROLL_THRESHOLD;
      setScrolledPast(window.scrollY > threshold);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const show = scrolledPast && !hidden;

  const handleClick = (e) => {
    e.currentTarget.blur();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={t('backToTop')}
      title={t('backToTop')}
      aria-hidden={!show}
      tabIndex={show ? 0 : -1}
      className={cn(
        'fixed right-4 z-30 inline-flex h-[46px] w-[46px] items-center justify-center rounded-full border border-[rgba(48,56,46,0.14)] bg-[rgba(250,248,242,0.55)] text-[#30382E] shadow-[0_8px_24px_-6px_rgba(48,56,46,0.14),inset_0_1px_0_rgba(255,255,255,0.45)] backdrop-blur-[14px] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[rgba(250,248,242,0.75)] hover:text-botanical cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:right-6 md:h-11 md:w-11',
        raisedOnMobile
          ? 'bottom-[calc(86px+env(safe-area-inset-bottom))] md:bottom-6'
          : import.meta.env.DEV
            ? 'bottom-[calc(64px+env(safe-area-inset-bottom))] md:bottom-16'
            : 'bottom-[calc(16px+env(safe-area-inset-bottom))] md:bottom-6',
        import.meta.env.DEV && raisedOnMobile && 'md:bottom-16',
        show
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-2 opacity-0',
      )}
    >
      <ArrowUp className="h-[19px] w-[19px]" strokeWidth={1.6} />
    </button>
  );
}
