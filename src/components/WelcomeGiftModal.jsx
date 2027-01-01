import React, { useState } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check, Copy, X } from 'lucide-react';
import { useReturnFocus } from '@/components/ui/useReturnFocus';
import { WELCOME_GIFT_CONFIG } from '@/config/welcomeGift';
import { formatDeliveryDate } from '@/lib/deliveryDates';
import { assetUrl, cn } from '@/lib/utils';

export default function WelcomeGiftModal({
  open,
  onOpenChange,
  claimedOffer,
  submitting,
  errorCode,
  onClearError,
  onSubmitEmail,
  onApplyOffer,
  onDismiss,
}) {
  const { t, i18n } = useTranslation();
  const focusProps = useReturnFocus();
  const [email, setEmail] = useState('');
  const [copied, setCopied] = useState(false);

  const photoSrc = assetUrl(WELCOME_GIFT_CONFIG.photoPath);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSubmitEmail({ email, locale: i18n.language });
  };

  const handleCopy = async () => {
    if (!claimedOffer?.code) return;
    try {
      await navigator.clipboard.writeText(claimedOffer.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback copy for restricted clipboard environments
      const area = document.createElement('textarea');
      area.value = claimedOffer.code;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      } finally {
        document.body.removeChild(area);
      }
    }
  };

  const errorMessage =
    errorCode === 'INVALID_EMAIL'
      ? t('welcomeGift.invalidEmail')
      : errorCode
        ? t('welcomeGift.submitError')
        : null;

  const formattedExpiry = claimedOffer?.expiresAt
    ? formatDeliveryDate(claimedOffer.expiresAt, i18n.language)
    : null;

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="welcome-overlay fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]" />

        <DialogPrimitive.Content
          {...focusProps}
          className={cn(
            'welcome-modal fixed z-50 flex flex-col overflow-hidden bg-[#FAF8F3] text-[#30382E] focus:outline-none',
            // Mobile: compact bottom sheet (max 78dvh, 16px top radius)
            'inset-x-0 bottom-0 max-h-[78dvh] rounded-t-[16px] shadow-[0_-12px_40px_-8px_rgba(48,56,46,0.18)]',
            // Desktop: centered 790px two-column modal (12px radius)
            'md:inset-auto md:left-1/2 md:top-1/2 md:w-[calc(100vw-48px)] md:max-w-[790px] md:min-h-[470px] md:max-h-[90dvh] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-[12px] md:shadow-[0_24px_64px_-16px_rgba(48,56,46,0.24)]',
          )}
        >
          <DialogPrimitive.Title className="sr-only">
            {t('welcomeGift.tabLabel')}
          </DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            {t('welcomeGift.lead')}
          </DialogPrimitive.Description>

          {/* Simple top-right close icon (44×44 accessible target) */}
          <DialogPrimitive.Close
            aria-label={t('close')}
            className="absolute right-2.5 top-2.5 z-20 inline-flex h-11 w-11 items-center justify-center rounded-md bg-[#FAF8F3]/80 text-[#30382E]/80 backdrop-blur-xs transition-colors duration-150 hover:text-[#30382E] md:bg-transparent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-[18px] w-[18px]" strokeWidth={1.5} />
          </DialogPrimitive.Close>

          <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto md:grid-cols-[45fr_55fr] md:overflow-hidden">
            {/* Left Column (Desktop 45%) / Top Banner (Mobile): Editorial Stationery Photo */}
            <div className="relative h-[112px] shrink-0 overflow-hidden bg-studio sm:h-[136px] md:h-auto md:min-h-[470px]">
              <img
                src={photoSrc}
                alt={t('welcomeGift.photoAlt')}
                className="h-full w-full object-cover object-center"
              />
            </div>

            {/* Right Column (Desktop 55%): Vertically Centred Form / Success State */}
            <div className="flex flex-col justify-center overflow-y-auto px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-7 md:px-10 md:py-10">
              {!claimedOffer ? (
                <div key="form" className="welcome-fade">
                  <div className="mb-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#696F65] md:mb-3 md:text-[10.5px]">
                    MS FLOWERS
                  </div>

                  <h2 className="font-serif text-[22px] font-normal leading-[1.2] tracking-[-0.01em] text-[#30382E] sm:text-[25px] md:text-[30px]">
                    {t('welcomeGift.heading')}
                  </h2>

                  <p className="mt-1.5 text-[13.5px] font-medium leading-[1.55] text-[#30382E] md:mt-3 md:text-[14.5px] md:leading-[1.65]">
                    {t('welcomeGift.lead', {
                      percent: WELCOME_GIFT_CONFIG.discountPercent,
                    })}
                  </p>

                  <p className="mt-1 text-[13px] leading-[1.6] text-[#696F65] md:mt-1.5 md:text-[14px] md:leading-[1.7]">
                    {t('welcomeGift.body')}
                  </p>

                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="mt-4 space-y-2.5 md:mt-6 md:space-y-3"
                  >
                    <div>
                      <input
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errorCode) onClearError();
                        }}
                        placeholder={t('welcomeGift.emailPlaceholder')}
                        aria-label={t('welcomeGift.emailPlaceholder')}
                        aria-invalid={Boolean(errorMessage)}
                        className={cn(
                          'h-11 w-full rounded-[7px] border bg-white/80 px-3.5 text-[14px] text-[#30382E] placeholder:text-[#696F65]/80 transition-colors duration-150 focus:border-botanical focus:outline-none md:h-12',
                          errorMessage ? 'border-[#A34B3F]' : 'border-border',
                        )}
                      />
                      {errorMessage && (
                        <p
                          role="alert"
                          className="mt-1 text-[12px] text-[#A34B3F]"
                        >
                          {errorMessage}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="h-11 w-full rounded-[7px] bg-botanical text-[14px] font-medium tracking-[0.03em] text-[#FAF8F3] transition-colors duration-150 hover:bg-botanical/90 disabled:opacity-60 md:h-12 cursor-pointer"
                    >
                      {submitting
                        ? t('welcomeGift.submitting')
                        : t('welcomeGift.cta')}
                    </button>
                  </form>

                  <div className="mt-2.5 text-center md:mt-4">
                    <button
                      type="button"
                      onClick={onDismiss}
                      className="inline-block py-1 text-[12px] text-[#696F65] underline decoration-[#696F65]/40 underline-offset-4 transition-colors duration-150 hover:text-[#30382E] md:text-[12.5px] cursor-pointer"
                    >
                      {t('welcomeGift.dismiss')}
                    </button>
                  </div>

                  <p className="mt-2.5 text-[10.5px] leading-[1.55] text-[#696F65]/85 md:mt-4 md:text-[11px] md:leading-[1.6]">
                    {t('welcomeGift.consent')}{' '}
                    <Link
                      to={WELCOME_GIFT_CONFIG.privacyPolicyPath}
                      onClick={onDismiss}
                      className="underline underline-offset-2 transition-colors hover:text-[#30382E]"
                    >
                      {t('welcomeGift.privacyPolicy')}
                    </Link>
                    .
                  </p>
                </div>
              ) : (
                <div key="success" className="welcome-fade">
                  <div className="mb-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#696F65] md:mb-3 md:text-[10.5px]">
                    MS FLOWERS
                  </div>

                  <h2 className="font-serif text-[22px] font-normal leading-[1.2] tracking-[-0.01em] text-[#30382E] sm:text-[25px] md:text-[30px]">
                    {t('welcomeGift.successHeading')}
                  </h2>

                  <p className="mt-1.5 text-[13.5px] leading-[1.6] text-[#696F65] md:mt-2.5 md:text-[14.5px] md:leading-[1.7]">
                    {claimedOffer.status === 'existing_subscriber'
                      ? t('welcomeGift.existingSubscriberNote')
                      : t('welcomeGift.successLead', {
                          percent: claimedOffer.discountPercent,
                        })}
                  </p>

                  {/* Outlined Coupon Container with One-Click Copy */}
                  <div className="mt-4 flex items-center justify-between gap-2 rounded-[7px] border border-border bg-white/75 px-3.5 py-2.5 md:mt-6 md:px-4 md:py-3">
                    <span className="font-sans text-[14.5px] font-semibold tracking-[0.08em] tabular-nums text-[#30382E] md:text-[15px]">
                      {claimedOffer.code}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopy}
                      aria-label={t('welcomeGift.copyCode')}
                      className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-[5px] px-2.5 text-[12px] font-medium text-botanical transition-colors duration-150 hover:bg-secondary cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-olive" strokeWidth={1.8} />
                          <span>{t('welcomeGift.copied')}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                          <span>{t('welcomeGift.copy')}</span>
                        </>
                      )}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onApplyOffer(claimedOffer)}
                    className="mt-3.5 h-11 w-full rounded-[7px] bg-botanical text-[14px] font-medium tracking-[0.03em] text-[#FAF8F3] transition-colors duration-150 hover:bg-botanical/90 md:mt-4 md:h-12 cursor-pointer"
                  >
                    {t('welcomeGift.applyCta')}
                  </button>

                  {/* Conditions & Expiry */}
                  <div className="mt-3 space-y-1 text-[11px] leading-[1.55] text-[#696F65] md:mt-4 md:text-[11.5px]">
                    <p>
                      {formattedExpiry &&
                        t('welcomeGift.validUntil', { date: formattedExpiry })}
                      {claimedOffer.firstOrderOnly &&
                        ` · ${t('welcomeGift.firstOrderOnly')}`}
                      {!claimedOffer.combinable &&
                        ` · ${t('welcomeGift.notCombinable')}`}
                    </p>
                    {claimedOffer.isPreview && (
                      <p className="text-[#696F65]/80">
                        {t('welcomeGift.previewNotice')}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
