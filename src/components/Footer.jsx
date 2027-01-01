import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { toast } from 'sonner';
import { markNewsletterSubscribed } from '@/hooks/useWelcomeGift';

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
    markNewsletterSubscribed();
    setSubscribed(true);
    setEmail('');
    toast.success(t('newsletterSuccess'));
  };

  return (
    <footer
      id="studio"
      className="scroll-mt-[72px] border-t border-border bg-secondary pt-12 pb-10 text-muted-foreground md:pt-16 lg:pt-20"
    >
      <div className="page-container">
        <div className="grid grid-cols-1 gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_1fr_1.15fr] lg:gap-10">
          {/* Column 1: Wordmark & Brand Statement */}
          <div>
            <Link
              to="/#top"
              className="inline-block font-serif text-[22px] font-medium uppercase tracking-[0.2em] text-foreground transition-colors duration-150 hover:text-terracotta"
            >
              MS Flowers
            </Link>
            <p className="mt-3 max-w-[320px] font-serif text-[18px] leading-[1.6] text-foreground md:text-[20px]">
              {t('footerStatement')}
            </p>
            <p className="mt-2.5 text-[13px] leading-[1.7] text-muted-foreground">
              {t('studio')}
            </p>
          </div>

          {/* Column 2: Collections */}
          <div>
            <div className="mb-3 text-[12px] font-medium uppercase tracking-[0.14em] text-foreground">
              {t('collection')}
            </div>
            <ul className="space-y-2.5 text-[14px]">
              <li>
                <Link
                  to="/#collection"
                  className="text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  {t('all')}
                </Link>
              </li>
              <li>
                <Link
                  to="/#collection"
                  className="text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  {t('la-collection-galerie')}
                </Link>
              </li>
              <li>
                <Link
                  to="/#unboxing"
                  className="text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  {t('unboxingEyebrow')}
                </Link>
              </li>
              <li>
                <Link
                  to="/#care-guide"
                  className="text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  {t('care')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Delivery & Studio Info */}
          <div>
            <div className="mb-3 text-[12px] font-medium uppercase tracking-[0.14em] text-foreground">
              {t('footerServiceTitle')}
            </div>
            <ul className="space-y-2.5 text-[14px] leading-[1.7] text-muted-foreground">
              <li>
                <Link
                  to="/track-order"
                  className="font-medium text-foreground underline-offset-4 transition-colors duration-150 hover:text-terracotta hover:underline"
                >
                  {t('trackOrder')}
                </Link>
              </li>
              <li>{t('pickup')}</li>
              <li>{t('freshDaily')}</li>
              <li className="text-[13px]">{t('deliveryLeadTimeNote')}</li>
            </ul>
          </div>

          {/* Column 4: Newsletter */}
          <div>
            <div className="mb-3 text-[12px] font-medium uppercase tracking-[0.14em] text-foreground">
              {t('newsletterTitle')}
            </div>
            <p className="mb-4 text-[14px] leading-[1.7] text-muted-foreground">
              {t('newsletterHint')}
            </p>
            {subscribed ? (
              <div className="inline-flex items-center gap-2 text-[14px] font-medium text-botanical">
                <Check className="h-4 w-4" /> {t('newsletterSubscribed')}
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex items-center gap-2 border-b border-foreground/35 pb-2 focus-within:border-botanical"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('newsletterPlaceholder')}
                  aria-label={t('newsletterPlaceholder')}
                  className="w-full min-w-0 bg-transparent py-1 text-[14px] text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-medium uppercase tracking-[0.12em] text-foreground transition-colors duration-150 hover:text-terracotta cursor-pointer"
                >
                  {t('newsletterSubmit')} <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-2 border-t border-border pt-6 text-[13px] text-muted-foreground sm:flex-row sm:items-center">
          <span>
            © {new Date().getFullYear()} MS Flowers. {t('footerRights')}
          </span>
          <span>{t('footer')}</span>
        </div>
      </div>
    </footer>
  );
}
