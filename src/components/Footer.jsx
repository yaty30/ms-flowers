import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import { markNewsletterSubscribed } from '@/hooks/useWelcomeGift';
import { subscribeNewsletter } from '@/lib/commerce/newsletterService';
import { assetUrl, cn } from '@/lib/utils';

function MobileFooterSection({ title, children }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-t border-border">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-[48px] w-full items-center justify-between py-3 text-left text-[12px] font-medium uppercase tracking-[0.14em] text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span>{title}</span>
        <ChevronDown
          className={cn(
            'h-4 w-4 text-muted-foreground transition-transform duration-200',
            open && 'rotate-180',
          )}
          strokeWidth={1.5}
        />
      </button>
      <div
        inert={!open || undefined}
        aria-hidden={!open}
        className={cn(
          'grid transition-[grid-template-rows] duration-200 ease-out',
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div className="overflow-hidden">
          <div className="pb-4 pt-1">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default function Footer() {
  const { t, i18n } = useTranslation();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null); // 'subscribed' | 'preview' | null

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const result = await subscribeNewsletter({
        email,
        locale: i18n.language,
      });
      if (result.isPreview) {
        setStatus('preview');
        toast.info(t('newsletterPreviewNotice'));
        return;
      }
      markNewsletterSubscribed();
      setStatus('subscribed');
      setEmail('');
      toast.success(t('newsletterSuccess'));
    } catch (err) {
      toast.error(
        err?.code === 'INVALID_EMAIL'
          ? t('newsletterInvalid')
          : t('newsletterError'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const newsletterForm =
    status === 'subscribed' ? (
      <div className="inline-flex items-center gap-2 text-[14px] font-medium text-botanical">
        <Check className="h-4 w-4" strokeWidth={1.6} /> {t('newsletterSubscribed')}
      </div>
    ) : (
      <div>
        <form
          onSubmit={handleSubscribe}
          noValidate
          className="flex items-center gap-2 border-b border-foreground/35 pb-2 focus-within:border-botanical"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status === 'preview') setStatus(null);
            }}
            placeholder={t('newsletterPlaceholder')}
            aria-label={t('newsletterPlaceholder')}
            className="w-full min-w-0 bg-transparent py-1 text-[16px] text-foreground placeholder:text-muted-foreground focus:outline-none md:text-[14px]"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 text-[12px] font-medium uppercase tracking-[0.12em] text-foreground transition-colors duration-150 hover:text-terracotta disabled:opacity-50 cursor-pointer"
          >
            {t('newsletterSubmit')}{' '}
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>
        </form>
        {status === 'preview' && (
          <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
            {t('newsletterPreviewNotice')}
          </p>
        )}
      </div>
    );

  return (
    <footer
      id="studio"
      className="scroll-mt-[72px] border-t border-border bg-secondary pt-10 pb-[calc(2.5rem+env(safe-area-inset-bottom))] text-muted-foreground md:pt-16 md:pb-10 lg:pt-20"
    >
      <div className="page-container">
        {/* Mobile Compact Footer: Branding + Order Tracking + Newsletter + Collapsible Accordions */}
        <div className="md:hidden">
          <div className="pb-6">
            <Link
              to="/#top"
              aria-label="MS Flowers"
              className="inline-block transition-opacity duration-150 hover:opacity-80"
            >
              <img
                src={assetUrl('/images/brand/logo.svg')}
                alt="MS Flowers Handcrafts"
                className="h-[78px] w-[78px] object-contain"
              />
            </Link>
            <p className="mt-3 max-w-[300px] font-serif text-[17px] leading-[1.55] text-foreground">
              {t('footerStatement')}
            </p>
            <div className="mt-4">
              <Link
                to="/track-order"
                className="inline-flex min-h-[40px] items-center gap-1.5 text-[13px] font-medium text-foreground underline decoration-foreground/35 underline-offset-4 transition-colors hover:text-terracotta"
              >
                <span>{t('trackOrder')}</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
              </Link>
            </div>
          </div>

          <MobileFooterSection title={t('collection')}>
            <ul className="space-y-2.5 text-[14px]">
              <li>
                <Link
                  to="/#collection"
                  className="inline-flex min-h-[36px] items-center text-muted-foreground transition-colors hover:text-foreground"
                >
                  {t('all')}
                </Link>
              </li>
              <li>
                <Link
                  to="/?collection=la-collection-galerie#collection"
                  className="inline-flex min-h-[36px] items-center text-muted-foreground transition-colors hover:text-foreground"
                >
                  {t('la-collection-galerie')}
                </Link>
              </li>
              <li>
                <Link
                  to="/#unboxing"
                  className="inline-flex min-h-[36px] items-center text-muted-foreground transition-colors hover:text-foreground"
                >
                  {t('unboxingEyebrow')}
                </Link>
              </li>
              <li>
                <Link
                  to="/#care-guide"
                  className="inline-flex min-h-[36px] items-center text-muted-foreground transition-colors hover:text-foreground"
                >
                  {t('care')}
                </Link>
              </li>
            </ul>
          </MobileFooterSection>

          <MobileFooterSection title={t('footerServiceTitle')}>
            <ul className="space-y-2 text-[14px] leading-[1.65] text-muted-foreground">
              <li>
                <Link
                  to="/about"
                  className="inline-flex min-h-[36px] items-center text-muted-foreground transition-colors hover:text-foreground"
                >
                  {t('about')}
                </Link>
              </li>
              <li>
                <Link
                  to="/faqs"
                  className="inline-flex min-h-[36px] items-center text-muted-foreground transition-colors hover:text-foreground"
                >
                  {t('faqPage.navLabel')}
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="inline-flex min-h-[36px] items-center text-muted-foreground transition-colors hover:text-foreground"
                >
                  {t('contactPage.navLabel')}
                </Link>
              </li>
              <li className="pt-1 text-[13px]">{t('pickup')}</li>
              <li className="text-[13px]">{t('deliveryLeadTimeNote')}</li>
            </ul>
          </MobileFooterSection>

          <div className="border-t border-border py-6">
            <div className="mb-2 text-[12px] font-medium uppercase tracking-[0.14em] text-foreground">
              {t('newsletterTitle')}
            </div>
            <p className="mb-3.5 text-[13.5px] leading-[1.65] text-muted-foreground">
              {t('newsletterHint')}
            </p>
            {newsletterForm}
          </div>
        </div>

        {/* Desktop Multi-Column Footer (preserved) */}
        <div className="hidden grid-cols-2 gap-10 pb-12 md:grid lg:grid-cols-[1.35fr_0.8fr_1fr_1.15fr]">
          {/* Column 1: Heritage Botanical Crest & Brand Statement */}
          <div>
            <Link
              to="/#top"
              aria-label="MS Flowers"
              className="inline-block transition-opacity duration-150 hover:opacity-80"
            >
              <img
                src={assetUrl('/images/brand/logo.svg')}
                alt="MS Flowers Handcrafts"
                className="h-[96px] w-[96px] object-contain"
              />
            </Link>
            <p className="mt-3.5 max-w-[320px] font-serif text-[18px] leading-[1.6] text-foreground md:text-[20px]">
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
                  to="/?collection=la-collection-galerie#collection"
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
                  to="/about"
                  className="text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  {t('about')}
                </Link>
              </li>
              <li>
                <Link
                  to="/faqs"
                  className="text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  {t('faqPage.navLabel')}
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  {t('contactPage.navLabel')}
                </Link>
              </li>
              <li>
                <Link
                  to="/track-order"
                  className="font-medium text-foreground underline-offset-4 transition-colors duration-150 hover:text-terracotta hover:underline"
                >
                  {t('trackOrder')}
                </Link>
              </li>
              <li className="pt-1 text-[13px]">{t('pickup')}</li>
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
            {newsletterForm}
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
