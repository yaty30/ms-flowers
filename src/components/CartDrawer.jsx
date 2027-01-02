import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import React, { useMemo } from 'react';
import { ShoppingBag, X } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/CartContext';
import { ADD_ONS, localizeAddon } from '@/data/addons';
import { formatMoney } from '@/lib/commerce';
import {
  CartItemRow,
  FreeDeliveryIndicator,
} from '@/components/CartShared';
import { toast } from 'sonner';

/**
 * Quick-review Mini-Bag drawer: product summary, quantity controls, item removal,
 * subtotal/discount preview, and navigation to /cart for full order configuration.
 */
export default function CartDrawer({ products }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const {
    lines,
    totalQuantity,
    currencyCode,
    cost,
    appliedDiscount,
    removeDiscount,
    fulfillment,
    isOpen,
    setIsOpen,
    closeCart,
    updateQuantity,
    removeLine,
  } = useCart();

  const localizedAddons = useMemo(
    () => ADD_ONS.map((addon) => localizeAddon(addon, t)),
    [t],
  );

  React.useLayoutEffect(() => {
    if (isOpen) {
      toast.dismiss();
    }
  }, [isOpen]);

  const handleReviewBag = () => {
    closeCart();
    navigate('/cart');
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent side="right" className="bg-background shadow-xl">
        {/* Sticky Header */}
        <SheetHeader className="shrink-0 bg-background">
          <SheetTitle className="flex items-baseline gap-2 font-serif text-[23px] font-normal tracking-[-0.01em] text-foreground">
            <span>{t('yourBag')}</span>
            {totalQuantity > 0 && (
              <span className="font-sans text-[14px] font-normal tabular-nums text-muted-foreground">
                ({totalQuantity})
              </span>
            )}
          </SheetTitle>
          <SheetDescription className="sr-only">{t('review')}</SheetDescription>
        </SheetHeader>

        {/* Scrollable Mini-Bag Summary */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6">
          {lines.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag
                className="mx-auto h-7 w-7 text-muted-foreground"
                strokeWidth={1.4}
              />
              <h3 className="mt-4 font-serif text-[22px] font-normal text-foreground">
                {t('empty')}
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                {t('emptyHint')}
              </p>
              <Button
                variant="outline"
                className="mt-6"
                onClick={() => {
                  closeCart();
                  navigate('/#collection');
                }}
              >
                {t('browse')}
              </Button>
            </div>
          ) : (
            <div>
              {/* Free Delivery Indicator */}
              <div className="border-b border-border">
                <FreeDeliveryIndicator
                  method={fulfillment.method}
                  subtotalAmount={cost.subtotalAmount.amount}
                  currencyCode={currencyCode}
                />
              </div>

              {/* Shopping Bag Items (quick-review mode: quantity & remove) */}
              <div className="divide-y divide-border">
                {lines.map((line) => (
                  <CartItemRow
                    key={line.id}
                    line={line}
                    products={products}
                    localizedAddons={localizedAddons}
                    onUpdateQuantity={updateQuantity}
                    onRemoveLine={removeLine}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Order Summary */}
        {lines.length > 0 && (
          <div className="shrink-0 border-t border-border bg-background px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-6">
            {appliedDiscount && Number(cost.discountAmount?.amount || 0) > 0 && (
              <div className="mb-1.5 flex items-center justify-between gap-2 text-[13px] text-olive">
                <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                  <span className="truncate font-medium tabular-nums">
                    {appliedDiscount.code} (−{appliedDiscount.discountPercent}%)
                  </span>
                  <button
                    type="button"
                    onClick={removeDiscount}
                    aria-label={t('welcomeGift.removeDiscount')}
                    className="grid h-6 w-6 shrink-0 place-items-center rounded text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
                  >
                    <X className="h-3 w-3" strokeWidth={1.6} />
                  </button>
                </span>
                <span className="shrink-0 font-medium tabular-nums">
                  −{formatMoney(cost.discountAmount)}
                </span>
              </div>
            )}

            <div className="mb-4 flex items-baseline justify-between">
              <span className="text-[16px] font-medium text-foreground">
                {t('subtotal')}
              </span>
              <span className="text-[21px] font-semibold tabular-nums text-foreground">
                {formatMoney(cost.totalAmount || cost.subtotalAmount)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleReviewBag}
              className="h-[50px] w-full rounded-[6px] bg-botanical text-[14px] font-medium tracking-[0.04em] text-background transition-colors duration-150 hover:bg-botanical/90 cursor-pointer"
            >
              {t('reviewBag')}
            </button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
