import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Check, Clock, MapPin, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { STUDIO_INFO } from '@/config/studio';
import { assetUrl } from '@/lib/utils';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactPage() {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedMode, setSubmittedMode] = useState(null); // 'sent' | 'preview' | null

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submittedMode) setSubmittedMode(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = t('contactPage.errorName');
    if (!EMAIL_RE.test(form.email.trim()))
      nextErrors.email = t('contactPage.errorEmail');
    if (form.message.trim().length < 6)
      nextErrors.message = t('contactPage.errorMessage');

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      if (!STUDIO_INFO.contactEndpoint) {
        await new Promise((r) => window.setTimeout(r, 250));
        setSubmittedMode('preview');
        toast.info(t('contactPage.previewToast'));
        return;
      }

      const res = await fetch(STUDIO_INFO.contactEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('CONTACT_FAILED');

      setSubmittedMode('sent');
      setForm({ name: '', email: '', phone: '', message: '' });
      toast.success(t('contactPage.sentToast'));
    } catch {
      toast.error(t('contactPage.errorSubmit'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="py-12 md:py-16 lg:py-20">
      <div className="page-container">
        {/* Quiet Editorial Header */}
        <header className="mx-auto max-w-[680px] text-center">
          <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.2em] text-olive">
            {t('contactPage.eyebrow')}
          </p>
          <h1 className="font-serif text-[clamp(2rem,3.8vw,3.1rem)] font-normal leading-[1.2] tracking-[-0.015em] text-foreground">
            {t('contactPage.title')}
          </h1>
          <p className="mx-auto mt-4 max-w-[520px] text-[15px] leading-[1.75] text-muted-foreground">
            {t('contactPage.subtitle')}
          </p>
        </header>

        {/* Two-Column Studio Information & Inquiry Form */}
        <section className="mt-12 grid grid-cols-1 items-start gap-12 border-t border-border pt-12 md:mt-16 md:grid-cols-[minmax(0,44fr)_minmax(0,56fr)] md:gap-14 md:pt-16 lg:gap-16">
          {/* Left: Studio Info & Editorial Stationery Image */}
          <div className="space-y-8">
            <div className="overflow-hidden rounded-[10px] bg-studio">
              <img
                src={assetUrl('/images/unboxing/card.jpg')}
                alt={t('contactPage.photoAlt')}
                className="aspect-[16/11] w-full object-cover"
              />
            </div>

            <div className="space-y-6">
              <div className="flex items-start gap-3.5 border-b border-border pb-5">
                <Clock
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-olive"
                  strokeWidth={1.5}
                />
                <div>
                  <h2 className="text-[12px] font-medium uppercase tracking-[0.14em] text-foreground">
                    {t('contactPage.hoursTitle')}
                  </h2>
                  <p className="mt-1.5 text-[14px] leading-[1.7] text-muted-foreground">
                    {t('contactPage.hoursDetail')}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-b border-border pb-5">
                <MapPin
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-olive"
                  strokeWidth={1.5}
                />
                <div>
                  <h2 className="text-[12px] font-medium uppercase tracking-[0.14em] text-foreground">
                    {t('contactPage.studioTitle')}
                  </h2>
                  <p className="mt-1.5 text-[14px] leading-[1.7] text-muted-foreground">
                    {STUDIO_INFO.pickupAddress || t('contactPage.studioDetail')}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <MessageSquare
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-olive"
                  strokeWidth={1.5}
                />
                <div>
                  <h2 className="text-[12px] font-medium uppercase tracking-[0.14em] text-foreground">
                    {t('contactPage.bespokeTitle')}
                  </h2>
                  <p className="mt-1.5 text-[14px] leading-[1.7] text-muted-foreground">
                    {t('contactPage.bespokeDetail', {
                      min: STUDIO_INFO.leadDaysMin,
                      max: STUDIO_INFO.leadDaysMax,
                    })}
                  </p>
                  <div className="mt-3">
                    <Link
                      to="/faqs"
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:text-botanical"
                    >
                      <span>{t('contactPage.viewFaqs')}</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Clean Inquiry Form */}
          <div>
            <h2 className="font-serif text-[26px] font-normal leading-[1.25] text-foreground">
              {t('contactPage.formTitle')}
            </h2>
            <p className="mt-2 text-[14px] leading-[1.7] text-muted-foreground">
              {t('contactPage.formIntro')}
            </p>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="mt-7 space-y-5"
            >
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block text-[12px] font-medium uppercase tracking-[0.12em] text-foreground/85"
                >
                  {t('contactPage.fieldName')}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder={t('contactPage.placeholderName')}
                  className="h-12 w-full rounded-[6px] border border-border bg-transparent px-3.5 text-[16px] text-foreground placeholder:text-muted-foreground/75 transition-colors focus:border-botanical focus:outline-none md:text-[14.5px]"
                />
                {errors.name && (
                  <p className="mt-1.5 text-[12.5px] text-[#A34B3F]">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-[12px] font-medium uppercase tracking-[0.12em] text-foreground/85"
                  >
                    {t('contactPage.fieldEmail')}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder={t('contactPage.placeholderEmail')}
                    className="h-12 w-full rounded-[6px] border border-border bg-transparent px-3.5 text-[16px] text-foreground placeholder:text-muted-foreground/75 transition-colors focus:border-botanical focus:outline-none md:text-[14.5px]"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-[12.5px] text-[#A34B3F]">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="mb-1.5 block text-[12px] font-medium uppercase tracking-[0.12em] text-foreground/85"
                  >
                    {t('contactPage.fieldPhone')}
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder={t('contactPage.placeholderPhone')}
                    className="h-12 w-full rounded-[6px] border border-border bg-transparent px-3.5 text-[16px] text-foreground placeholder:text-muted-foreground/75 transition-colors focus:border-botanical focus:outline-none md:text-[14.5px]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-[12px] font-medium uppercase tracking-[0.12em] text-foreground/85"
                >
                  {t('contactPage.fieldMessage')}
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={form.message}
                  onChange={(e) => updateField('message', e.target.value)}
                  placeholder={t('contactPage.placeholderMessage')}
                  className="w-full rounded-[6px] border border-border bg-transparent p-3.5 text-[16px] leading-relaxed text-foreground placeholder:text-muted-foreground/75 transition-colors focus:border-botanical focus:outline-none md:text-[14.5px]"
                />
                {errors.message && (
                  <p className="mt-1.5 text-[12.5px] text-[#A34B3F]">
                    {errors.message}
                  </p>
                )}
              </div>

              {submittedMode === 'sent' && (
                <div className="flex items-start gap-2.5 border-l-2 border-botanical pl-3.5 text-[14px] text-botanical">
                  <Check className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.6} />
                  <span>{t('contactPage.sentInline')}</span>
                </div>
              )}

              {submittedMode === 'preview' && (
                <p className="border-l-2 border-olive/60 pl-3.5 text-[13.5px] leading-[1.7] text-muted-foreground">
                  {t('contactPage.previewInline')}
                </p>
              )}

              <div className="pt-1">
                <Button
                  type="submit"
                  size="lg"
                  disabled={submitting}
                  className="h-12 w-full bg-botanical px-8 text-[12.5px] font-medium uppercase tracking-[0.12em] text-primary-foreground hover:bg-botanical/90 sm:w-auto"
                >
                  <span>
                    {submitting
                      ? t('contactPage.sending')
                      : t('contactPage.submit')}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                </Button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
