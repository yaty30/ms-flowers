import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Flower2,
  Loader2,
  PackageCheck,
  RotateCcw,
  Search,
  Sparkles,
  Store,
  Truck,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDevScenarios } from '@/context/DevScenarioContext';
import { formatMoney } from '@/lib/commerce';
import {
  ORDER_STEPS,
  SAMPLE_ORDERS,
  cancelPreviewOrder,
  findOrderByNumber,
  loadPreviewOrders,
} from '@/data/orders';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

function StepIcon({ step, fulfillmentMethod, className }) {
  if (step === 'confirmed') return <Check className={className} strokeWidth={1.6} />;
  if (step === 'crafting') return <Flower2 className={className} strokeWidth={1.5} />;
  if (step === 'inspected') return <PackageCheck className={className} strokeWidth={1.5} />;
  if (step === 'dispatched') {
    return fulfillmentMethod === 'pickup' ? (
      <Store className={className} strokeWidth={1.5} />
    ) : (
      <Truck className={className} strokeWidth={1.5} />
    );
  }
  return <Sparkles className={className} strokeWidth={1.5} />;
}

function TrackingSkeleton() {
  return (
    <section
      className="mt-12 border-t border-border pt-10 lg:mt-14 lg:pt-12"
      aria-busy="true"
    >
      <div className="mb-10 flex flex-col justify-between gap-5 rounded-xl bg-secondary/70 p-6 md:flex-row md:items-center md:p-8">
        <div className="space-y-3">
          <div className="h-6 w-52 animate-pulse rounded bg-border/80" />
          <div className="h-4 w-72 animate-pulse rounded bg-border/60" />
        </div>
        <div className="h-9 w-32 animate-pulse rounded-full bg-border/80" />
      </div>
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14">
        <div className="space-y-6">
          <div className="h-7 w-44 animate-pulse rounded bg-secondary" />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-secondary" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="h-5 w-40 animate-pulse rounded bg-secondary" />
                <div className="h-4 w-4/5 animate-pulse rounded bg-secondary/70" />
              </div>
            </div>
          ))}
        </div>
        <div className="space-y-4 lg:border-l lg:border-border lg:pl-12">
          <div className="h-7 w-36 animate-pulse rounded bg-secondary" />
          <div className="flex gap-4 border-y border-border py-5">
            <div className="h-[104px] w-[78px] shrink-0 animate-pulse rounded-[8px] bg-studio" />
            <div className="flex-1 space-y-2">
              <div className="h-5 w-2/3 animate-pulse rounded bg-secondary" />
              <div className="h-4 w-1/3 animate-pulse rounded bg-secondary/70" />
              <div className="h-4 w-1/4 animate-pulse rounded bg-secondary" />
            </div>
          </div>
          <div className="space-y-2 pt-2">
            <div className="h-4 w-full animate-pulse rounded bg-secondary/70" />
            <div className="h-5 w-full animate-pulse rounded bg-secondary" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function OrderTrackingPage({ products }) {
  const { t } = useTranslation();
  const { scenarios, setScenario } = useDevScenarios();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('order') || '';
  const [inputValue, setInputValue] = useState(initialQuery);
  const [submittedQuery, setSubmittedQuery] = useState(initialQuery);
  const [previewOrders, setPreviewOrders] = useState(() => loadPreviewOrders());
  const [lookingUp, setLookingUp] = useState(false);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [orderVersion, setOrderVersion] = useState(0);

  useEffect(() => {
    const paramOrder = searchParams.get('order') || '';
    if (paramOrder !== submittedQuery) {
      setInputValue(paramOrder);
      setSubmittedQuery(paramOrder);
      setConfirmingCancel(false);
    }
  }, [searchParams, submittedQuery]);

  const activeOrder = useMemo(
    () => (submittedQuery ? findOrderByNumber(submittedQuery) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [submittedQuery, orderVersion],
  );

  const runLookup = (cleaned) => {
    if (lookingUp) return;
    setConfirmingCancel(false);
    if (!cleaned) {
      setSubmittedQuery('');
      setSearchParams({}, { replace: true });
      return;
    }
    setLookingUp(true);
    setSearchParams({ order: cleaned }, { replace: true });
    window.setTimeout(() => {
      setSubmittedQuery(cleaned);
      setLookingUp(false);
    }, 260);
  };

  const handleLookup = (e) => {
    e.preventDefault();
    runLookup(inputValue.trim());
  };

  const handleQuickSelect = (orderNumber) => {
    setInputValue(orderNumber);
    runLookup(orderNumber);
  };

  const handleConfirmCancel = () => {
    if (!activeOrder?.isPreview || cancelling) return;
    setCancelling(true);
    window.setTimeout(() => {
      const updated = cancelPreviewOrder(activeOrder.orderNumber);
      if (updated) {
        setPreviewOrders(loadPreviewOrders());
        setOrderVersion((v) => v + 1);
        setConfirmingCancel(false);
        toast.success(t('states.orderCancelledToast'));
      }
      setCancelling(false);
    }, 300);
  };

  const resolveStepCopy = (step, method) => {
    if (step === 'dispatched' && method === 'pickup') {
      return {
        title: t('tracking.steps.readyPickupTitle'),
        desc: t('tracking.steps.readyPickupDesc'),
      };
    }
    if (step === 'delivered' && method === 'pickup') {
      return {
        title: t('tracking.steps.pickedUpTitle'),
        desc: t('tracking.steps.pickedUpDesc'),
      };
    }
    return {
      title: t(`tracking.steps.${step}Title`),
      desc: t(`tracking.steps.${step}Desc`),
    };
  };

  const isCancelled = Boolean(activeOrder?.cancelled);
  const activeStatusLabel = activeOrder
    ? isCancelled
      ? t('states.orderStatusCancelled')
      : resolveStepCopy(
          ORDER_STEPS[activeOrder.statusIndex],
          activeOrder.fulfillmentMethod,
        ).title
    : '';

  const showLoading = lookingUp || scenarios.tracking === 'loading';
  const showError = !showLoading && scenarios.tracking === 'error';

  return (
    <main className="py-12 md:py-16 lg:py-20">
      <div className="page-container">
        <div className="mb-8">
          <Link
            to="/#collection"
            className="inline-flex items-center gap-1.5 text-[12px] font-medium uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
            {t('browse')}
          </Link>
        </div>

        {/* Editorial Header & Lookup Form */}
        <section className="mx-auto max-w-[760px] text-center">
          <div className="mb-2.5 text-[12px] font-medium uppercase tracking-[0.18em] text-terracotta">
            {t('tracking.eyebrow')}
          </div>
          <h1 className="font-serif text-[32px] font-normal leading-[1.18] tracking-[-0.01em] text-foreground md:text-[40px]">
            {t('tracking.title')}
          </h1>
          <p className="mx-auto mt-3.5 max-w-[540px] text-[14px] leading-[1.75] text-muted-foreground md:text-[15px]">
            {t('tracking.intro')}
          </p>

          <form
            onSubmit={handleLookup}
            className="mx-auto mt-8 flex max-w-[540px] flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={t('tracking.placeholder')}
                aria-label={t('tracking.orderNumberLabel')}
                className="h-12 bg-card pl-11 pr-4 text-sm text-foreground"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              disabled={lookingUp}
              className="h-12 shrink-0 px-7 text-[12px] font-medium uppercase tracking-[0.12em]"
            >
              {lookingUp && <Loader2 className="h-4 w-4 animate-spin" />}
              {t('tracking.trackButton')}
            </Button>
          </form>

          {/* Quick Sample / Recent Preview Order Chips */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
            <span>{t('tracking.samplePrompt')}</span>
            {previewOrders.slice(0, 2).map((order) => (
              <button
                key={order.orderNumber}
                type="button"
                onClick={() => handleQuickSelect(order.orderNumber)}
                className={cn(
                  'min-h-[36px] rounded-full border px-3.5 py-1.5 font-sans text-xs font-medium tracking-[0.04em] tabular-nums transition-colors cursor-pointer',
                  submittedQuery.toUpperCase() === order.orderNumber
                    ? 'border-botanical bg-botanical text-background'
                    : 'border-border bg-card text-foreground hover:border-foreground/30 hover:bg-secondary',
                )}
              >
                {order.orderNumber}
              </button>
            ))}
            {SAMPLE_ORDERS.map((order) => (
              <button
                key={order.orderNumber}
                type="button"
                onClick={() => handleQuickSelect(order.orderNumber)}
                className={cn(
                  'min-h-[36px] rounded-full border px-3.5 py-1.5 font-sans text-xs font-medium tracking-[0.04em] tabular-nums transition-colors cursor-pointer',
                  submittedQuery.toUpperCase() === order.orderNumber
                    ? 'border-botanical bg-botanical text-background'
                    : 'border-border bg-card text-foreground hover:border-foreground/30 hover:bg-secondary',
                )}
              >
                {order.orderNumber}
              </button>
            ))}
          </div>
        </section>

        {/* Loading Skeleton */}
        {showLoading && <TrackingSkeleton />}

        {/* Lookup Error State */}
        {showError && (
          <section
            role="alert"
            className="mx-auto mt-12 max-w-[640px] rounded-xl border border-[#A34B3F]/25 bg-secondary/40 px-6 py-12 text-center"
          >
            <AlertCircle
              className="mx-auto h-7 w-7 text-[#A34B3F]"
              strokeWidth={1.4}
            />
            <h2 className="mt-3 font-serif text-2xl font-normal text-foreground">
              {t('states.trackingErrorTitle')}
            </h2>
            <p className="mt-2 text-[14px] leading-[1.7] text-muted-foreground">
              {t('states.trackingErrorDesc')}
            </p>
            <Button
              variant="outline"
              className="mt-5"
              onClick={() => {
                setScenario('tracking', 'normal');
                if (inputValue.trim()) runLookup(inputValue.trim());
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t('states.tryAgain')}
            </Button>
          </section>
        )}

        {/* Not Found State */}
        {!showLoading && !showError && submittedQuery && !activeOrder && (
          <section className="mx-auto mt-12 max-w-[640px] rounded-xl border border-dashed border-border bg-secondary/40 px-6 py-12 text-center">
            <Flower2
              className="mx-auto h-7 w-7 text-muted-foreground"
              strokeWidth={1.4}
            />
            <h2 className="mt-3 font-serif text-2xl font-normal text-foreground">
              {t('tracking.notFoundTitle')}
            </h2>
            <p className="mt-2 text-[14px] leading-[1.7] text-muted-foreground">
              {t('tracking.notFoundHint', { order: submittedQuery })}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <Button
                variant="outline"
                onClick={() => {
                  setInputValue('');
                  setSubmittedQuery('');
                  setSearchParams({}, { replace: true });
                }}
              >
                {t('states.tryAgain')}
              </Button>
              <Button asChild variant="ghost">
                <Link to="/#collection">{t('browse')}</Link>
              </Button>
            </div>
          </section>
        )}

        {/* Active Order Details */}
        {!showLoading && !showError && activeOrder && (
          <section className="mt-12 border-t border-border pt-10 lg:mt-14 lg:pt-12">
            {/* Status Summary Banner */}
            <div className="mb-10 flex flex-col justify-between gap-5 rounded-xl bg-secondary/70 p-6 md:flex-row md:items-center md:p-8">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[12px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                    {t('tracking.orderNumberLabel')}
                  </span>
                  <span className="font-sans text-[18px] font-semibold tracking-[0.06em] tabular-nums text-foreground md:text-[20px]">
                    {activeOrder.orderNumber}
                  </span>
                  {(activeOrder.isSample || activeOrder.isPreview) && (
                    <span className="rounded-full border border-border bg-background px-2.5 py-0.5 text-[11px] text-muted-foreground">
                      {activeOrder.isPreview
                        ? t('tracking.previewBadge')
                        : t('tracking.sampleBadge')}
                    </span>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    {activeOrder.fulfillmentMethod === 'pickup' ? (
                      <Store className="h-4 w-4 text-botanical" strokeWidth={1.5} />
                    ) : (
                      <Truck className="h-4 w-4 text-botanical" strokeWidth={1.5} />
                    )}
                    {activeOrder.fulfillmentMethod === 'pickup'
                      ? t('studioPickup')
                      : t('localDelivery')}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-botanical" strokeWidth={1.5} />
                    {activeOrder.scheduledDate}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-botanical" strokeWidth={1.5} />
                    {activeOrder.timeSlot}
                  </span>
                </div>
              </div>

              <div
                className={cn(
                  'inline-flex items-center gap-2 self-start rounded-full px-4 py-2 text-[13px] font-medium md:self-center',
                  isCancelled
                    ? 'bg-[#8E3C31] text-background'
                    : 'bg-botanical text-background',
                )}
              >
                {isCancelled ? (
                  <XCircle className="h-4 w-4" strokeWidth={1.6} />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-background/90" />
                )}
                {activeStatusLabel}
              </div>
            </div>

            {/* 2-Column Editorial Split: Progress Timeline + Bouquet Summary */}
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14">
              {/* Left: Lifecycle Status */}
              <div>
                <h2 className="mb-6 font-serif text-[24px] font-normal text-foreground md:text-[28px]">
                  {t('tracking.timelineTitle')}
                </h2>

                {isCancelled && (
                  <div className="mb-6 rounded-xl border border-[#A34B3F]/25 bg-[#A34B3F]/5 px-5 py-4 text-[13.5px] leading-[1.7] text-[#7D352B]">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 font-medium text-[#8E3C31]">
                      <span>{t('states.orderCancelledHeading')}</span>
                      {activeOrder.cancelledAt && (
                        <span className="text-[12px] font-normal tabular-nums text-muted-foreground">
                          {activeOrder.cancelledAt}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-muted-foreground">
                      {t('states.orderCancelledDesc')}
                    </p>
                  </div>
                )}

                <ol className={cn('relative space-y-0', isCancelled && 'opacity-55')}>
                  {ORDER_STEPS.map((step, idx) => {
                    const completed = !isCancelled && idx < activeOrder.statusIndex;
                    const current = !isCancelled && idx === activeOrder.statusIndex;
                    const isLast = idx === ORDER_STEPS.length - 1;
                    const { title, desc } = resolveStepCopy(
                      step,
                      activeOrder.fulfillmentMethod,
                    );
                    const time = activeOrder.timestamps?.[step];

                    return (
                      <li
                        key={step}
                        className="relative flex gap-4 pb-8 last:pb-0"
                      >
                        {!isLast && (
                          <span
                            aria-hidden="true"
                            className={cn(
                              'absolute left-[17px] top-9 bottom-0 w-px',
                              completed ? 'bg-botanical' : 'bg-border',
                            )}
                          />
                        )}

                        <span
                          className={cn(
                            'relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-colors',
                            completed
                              ? 'border-botanical bg-botanical text-background'
                              : current
                                ? 'border-botanical bg-background text-botanical ring-4 ring-botanical/12'
                                : 'border-border bg-background text-muted-foreground',
                          )}
                        >
                          {completed ? (
                            <Check className="h-4 w-4" strokeWidth={1.8} />
                          ) : (
                            <StepIcon
                              step={step}
                              fulfillmentMethod={activeOrder.fulfillmentMethod}
                              className="h-4 w-4"
                            />
                          )}
                        </span>

                        <div className="min-w-0 flex-1 pt-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h3
                              className={cn(
                                'font-serif text-[19px] leading-snug',
                                completed || current
                                  ? 'font-medium text-foreground'
                                  : 'font-normal text-muted-foreground',
                              )}
                            >
                              {title}
                            </h3>
                            {time && (
                              <span className="text-[12px] tabular-nums text-muted-foreground">
                                {time}
                              </span>
                            )}
                          </div>
                          <p
                            className={cn(
                              'mt-1 text-[14px] leading-[1.7]',
                              completed || current
                                ? 'text-muted-foreground'
                                : 'text-muted-foreground/70',
                            )}
                          >
                            {desc}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>

                {/* Simulated Cancellation Control for Active Preview Orders */}
                {activeOrder.isPreview && !isCancelled && (
                  <div className="mt-8 border-t border-border pt-6">
                    {!confirmingCancel ? (
                      <button
                        type="button"
                        onClick={() => setConfirmingCancel(true)}
                        className="text-[13px] text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-[#8E3C31] cursor-pointer"
                      >
                        {t('states.cancelPreviewOrder')}
                      </button>
                    ) : (
                      <div className="rounded-lg border border-border bg-secondary/50 p-4">
                        <p className="text-[13.5px] leading-relaxed text-foreground">
                          {t('states.cancelConfirmPrompt')}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2.5">
                          <button
                            type="button"
                            disabled={cancelling}
                            onClick={handleConfirmCancel}
                            className="inline-flex h-10 items-center gap-1.5 rounded-[6px] bg-[#8E3C31] px-4 text-[13px] font-medium text-background transition-colors hover:bg-[#8E3C31]/90 disabled:opacity-60 cursor-pointer"
                          >
                            {cancelling && (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            )}
                            <span>{t('states.confirmCancel')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmingCancel(false)}
                            className="h-10 rounded-[6px] border border-border bg-background px-4 text-[13px] font-medium text-foreground transition-colors hover:bg-secondary cursor-pointer"
                          >
                            {t('cancel')}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Right: Order Bouquet Summary */}
              <div className="lg:border-l lg:border-border lg:pl-12">
                <h2 className="mb-6 font-serif text-[24px] font-normal text-foreground md:text-[28px]">
                  {t('tracking.summaryTitle')}
                </h2>

                <div className="divide-y divide-border border-y border-border">
                  {activeOrder.items.map((item, idx) => {
                    const matched = item.handle
                      ? products.find((p) => p.handle === item.handle)
                      : null;
                    const title = matched?.title || item.fallbackTitle;
                    const imageUrl =
                      matched?.featuredImage?.url || item.fallbackImage;
                    const sizeLabel =
                      item.variantKey === 'deluxe'
                        ? t('deluxe')
                        : item.variantTitle || t('standard');

                    return (
                      <div key={`${item.handle || idx}`} className="py-5">
                        <div className="flex gap-4">
                          {imageUrl ? (
                            <div className="h-[104px] w-[78px] shrink-0 overflow-hidden rounded-[8px] bg-studio">
                              <img
                                src={imageUrl}
                                alt={title}
                                className="h-full w-full object-contain"
                              />
                            </div>
                          ) : (
                            <div className="grid h-[78px] w-[78px] shrink-0 place-items-center rounded-[8px] bg-secondary text-botanical">
                              <Flower2 className="h-6 w-6" strokeWidth={1.4} />
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            {matched ? (
                              <Link
                                to={'/products/' + encodeURIComponent(matched.handle)}
                                className="font-serif text-[20px] font-medium leading-snug text-foreground transition-colors hover:text-terracotta"
                              >
                                {title}
                              </Link>
                            ) : (
                              <div className="font-serif text-[20px] font-medium leading-snug text-foreground">
                                {title}
                              </div>
                            )}
                            <div className="mt-1 text-[13px] text-muted-foreground">
                              {sizeLabel} × {item.quantity}
                            </div>
                            <div className="mt-2 text-[14px] font-medium tabular-nums text-foreground">
                              {formatMoney({
                                amount: Number(item.unitPrice) * item.quantity,
                                currencyCode: activeOrder.currencyCode,
                              })}
                            </div>
                          </div>
                        </div>

                        {item.cardNote && (
                          <div className="mt-4 rounded-lg bg-secondary/60 px-4 py-3 text-[13px] leading-[1.7] text-muted-foreground">
                            <div className="mb-1 text-[11px] font-medium uppercase tracking-[0.14em] text-foreground">
                              {t('greetingCard')}
                            </div>
                            {item.cardNote.to && (
                              <div>
                                {t('cardTo')}: {item.cardNote.to}
                              </div>
                            )}
                            {item.cardNote.message && (
                              <div className="italic text-foreground">
                                “{item.cardNote.message}”
                              </div>
                            )}
                            {item.cardNote.from && (
                              <div>
                                {t('cardFrom')}: {item.cardNote.from}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 space-y-2 text-[14px]">
                  <div className="flex justify-between text-muted-foreground">
                    <span>{t('subtotal')}</span>
                    <span className="tabular-nums">
                      {formatMoney({
                        amount: activeOrder.subtotalAmount ?? activeOrder.totalAmount,
                        currencyCode: activeOrder.currencyCode,
                      })}
                    </span>
                  </div>
                  {Number(activeOrder.discountAmount || 0) > 0 && (
                    <div className="flex justify-between text-olive">
                      <span>
                        {activeOrder.discountCode
                          ? `${activeOrder.discountCode}${activeOrder.discountPercent ? ` (−${activeOrder.discountPercent}%)` : ''}`
                          : t('discount')}
                      </span>
                      <span className="font-medium tabular-nums">
                        −
                        {formatMoney({
                          amount: activeOrder.discountAmount,
                          currencyCode: activeOrder.currencyCode,
                        })}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-muted-foreground">
                    <span>{t('wrapCard')}</span>
                    <span>{t('free')}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>
                      {activeOrder.fulfillmentMethod === 'pickup'
                        ? t('studioPickup')
                        : t('localDelivery')}
                    </span>
                    <span className="tabular-nums">
                      {activeOrder.deliveryFee === '0'
                        ? t('free')
                        : activeOrder.deliveryFee
                          ? formatMoney({
                              amount: activeOrder.deliveryFee,
                              currencyCode: activeOrder.currencyCode,
                            })
                          : t('calculatedAtCheckout')}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-3 text-[16px] font-medium text-foreground">
                    <span>{t('total')}</span>
                    <span className="tabular-nums">
                      {formatMoney({
                        amount: activeOrder.totalAmount,
                        currencyCode: activeOrder.currencyCode,
                      })}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
