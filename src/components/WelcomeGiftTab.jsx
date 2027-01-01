import React from 'react';
import { useTranslation } from 'react-i18next';
import { Gift } from 'lucide-react';

export default function WelcomeGiftTab({ visible, onClick }) {
  const { t } = useTranslation();

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed left-4 bottom-[calc(16px+env(safe-area-inset-bottom))] z-30 inline-flex h-10 items-center gap-2 rounded-[8px] border border-border bg-[#FAF8F3] px-3.5 text-[12.5px] font-medium text-[#30382E] shadow-[0_6px_20px_-6px_rgba(48,56,46,0.14)] transition-colors duration-150 hover:bg-secondary md:left-6 md:bottom-6 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Gift className="h-3.5 w-3.5 text-botanical" strokeWidth={1.5} />
      <span>{t('welcomeGift.tabLabel')}</span>
    </button>
  );
}
