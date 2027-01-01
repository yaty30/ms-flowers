import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { MapPin, Clock, ArrowRight, Check } from 'lucide-react';
import { toast } from 'sonner';

export default function Footer() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !cleaned.includes('@')) {
      toast.error(t('newsletterInvalid'));
      return;
    }
    setSubscribed(true);
    setEmail('');
    toast.success(t('newsletterSuccess'));
  };

  return (
    <footer
      id="studio"
      className="border-t border-border bg-secondary/50 pt-14 pb-10 text-muted-foreground md:pt-16"
    >
      <div className="page-container">
        <div className="grid grid-cols-1 gap-10 border-b border-border pb-12 lg:grid-cols-[1.15fr_1fr_1fr] lg:items-start">
          <div>
            <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-terracotta">
              {t('about')}
            </div>
            <h2 className="max-w-[380px] font-serif text-[28px] font-normal leading-[1.2] text-foreground md:text-[32px]">
              {t('footer')}
            </h2>
          </div>

          <div className="flex flex-col gap-2.5 text-[13px]">
            <span className="inline-flex items-center gap-2 text-foreground/85">
              <MapPin
                className="h-3.5 w-3.5 shrink-0 text-olive"
                strokeWidth={1.5}
              />
              {t('pickup')}
            </span>
            <span className="inline-flex items-center gap-2 text-foreground/85">
              <Clock
                className="h-3.5 w-3.5 shrink-0 text-olive"
                strokeWidth={1.5}
              />
              {t('freshDaily')}
            </span>
            <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
              {t('sameDayNote')}
            </p>
          </div>

          <div>
            <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-foreground">
              {t('newsletterTitle')}
            </div>
            <p className="mb-3 text-[12px] leading-relaxed text-muted-foreground">
              {t('newsletterHint')}
            </p>
            {subscribed ? (
              <div className="inline-flex items-center gap-2 text-[12px] font-medium text-olive">
                <Check className="h-4 w-4" /> {t('newsletterSubscribed')}
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex items-center gap-2 border-b border-foreground/30 pb-1.5 focus-within:border-olive"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('newsletterPlaceholder')}
                  aria-label={t('newsletterPlaceholder')}
                  className="w-full min-w-0 bg-transparent py-1 text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium uppercase tracking-[0.12em] text-foreground transition-colors duration-150 hover:text-terracotta cursor-pointer"
                >
                  {t('newsletterSubmit')} <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-2 pt-6 text-[12px] text-muted-foreground sm:flex-row sm:items-center">
          <span className="font-serif text-[15px] uppercase tracking-[0.18em] text-foreground">
            MS Flowers
          </span>
          <span>
            {t('studio')} · © {new Date().getFullYear()}
          </span>
        </div>
      </div>
    </footer>
  );
}
