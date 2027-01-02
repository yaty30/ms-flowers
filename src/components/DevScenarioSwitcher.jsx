import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FlaskConical, RotateCcw, X } from 'lucide-react';
import { useDevScenarios } from '@/context/DevScenarioContext';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';

const GROUPS = [
  {
    key: 'catalog',
    label: 'Catalog & Stock',
    options: [
      { id: 'normal', label: 'Normal' },
      { id: 'availability', label: 'Sold Out / Variants' },
      { id: 'loading', label: 'Skeleton' },
      { id: 'error', label: 'Network Error' },
    ],
  },
  {
    key: 'delivery',
    label: 'Delivery Calendar',
    options: [
      { id: 'normal', label: 'Normal' },
      { id: 'date_closed', label: 'Selected Date Closed' },
      { id: 'slot_full', label: 'Afternoon Slot Full' },
    ],
  },
  {
    key: 'checkout',
    label: 'Cart & Checkout',
    options: [
      { id: 'normal', label: 'Normal' },
      { id: 'item_unavailable', label: 'Item Unavailable' },
      { id: 'network_error', label: 'Checkout Error' },
    ],
  },
  {
    key: 'tracking',
    label: 'Order Tracking',
    options: [
      { id: 'normal', label: 'Normal' },
      { id: 'loading', label: 'Skeleton' },
      { id: 'error', label: 'Lookup Error' },
    ],
  },
];

/**
 * Development-only scenario switcher for inspecting all UI/UX edge states.
 * Never mounted or bundled in production builds (`import.meta.env.DEV` gate).
 */
export default function DevScenarioSwitcher() {
  const { scenarios, setScenario, resetScenarios } = useDevScenarios();
  const { clearCart } = useCart();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const hasActiveOverride =
    scenarios.catalog !== 'normal' ||
    scenarios.delivery !== 'normal' ||
    scenarios.checkout !== 'normal' ||
    scenarios.tracking !== 'normal' ||
    scenarios.brokenImage;

  return (
    <div className="fixed right-3 bottom-[calc(14px+env(safe-area-inset-bottom))] z-40 md:right-5 md:bottom-5">
      {open ? (
        <div className="w-[min(320px,calc(100vw-24px))] rounded-xl border border-border bg-background/98 p-4 text-foreground shadow-xl backdrop-blur-md">
          <div className="mb-3 flex items-center justify-between border-b border-border pb-2.5">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-botanical">
              <FlaskConical className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>Dev Scenarios</span>
            </div>
            <div className="flex items-center gap-1">
              {hasActiveOverride && (
                <button
                  type="button"
                  onClick={resetScenarios}
                  title="Reset all scenarios"
                  className="inline-flex h-7 items-center gap-1 rounded px-2 text-[11px] text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close dev scenarios"
                className="grid h-7 w-7 place-items-center rounded text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="max-h-[60dvh] space-y-3.5 overflow-y-auto pr-0.5 text-xs">
            {GROUPS.map((group) => (
              <div key={group.key}>
                <div className="mb-1.5 text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  {group.label}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {group.options.map((opt) => {
                    const active = scenarios[group.key] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setScenario(group.key, opt.id)}
                        className={cn(
                          'rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                          active
                            ? 'border-botanical bg-botanical text-background'
                            : 'border-border bg-card text-foreground hover:bg-secondary',
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="border-t border-border pt-3">
              <div className="mb-1.5 text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                Quick States
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setScenario('brokenImage', !scenarios.brokenImage)
                  }
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                    scenarios.brokenImage
                      ? 'border-[#8E3C31] bg-[#8E3C31] text-background'
                      : 'border-border bg-card text-foreground hover:bg-secondary',
                  )}
                >
                  Broken Images
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearCart();
                    navigate('/cart');
                  }}
                  className="rounded-md border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-foreground hover:bg-secondary cursor-pointer"
                >
                  Empty Bag
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/track-order?order=MS-2026-0755')}
                  className="rounded-md border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-foreground hover:bg-secondary cursor-pointer"
                >
                  Cancelled Order
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/products/missing-bouquet')}
                  className="rounded-md border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-foreground hover:bg-secondary cursor-pointer"
                >
                  Missing Product
                </button>
              </div>
              <p className="mt-2.5 text-[10.5px] leading-relaxed text-muted-foreground">
                Demo promo codes on /cart: WELCOME10, ATELIER15 (min HK$1,500),
                GALERIE10, EXPIRED10, USED10.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open dev scenario switcher"
          className={cn(
            'inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-[11.5px] font-medium shadow-md backdrop-blur-md transition-colors cursor-pointer',
            hasActiveOverride
              ? 'border-botanical bg-botanical text-background'
              : 'border-border bg-background/90 text-foreground hover:bg-secondary',
          )}
        >
          <FlaskConical className="h-3.5 w-3.5" strokeWidth={1.6} />
          <span>Dev States</span>
        </button>
      )}
    </div>
  );
}
