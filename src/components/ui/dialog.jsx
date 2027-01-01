import { useTranslation } from 'react-i18next';
import React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { useReturnFocus } from './useReturnFocus';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;

export const DialogOverlay = React.forwardRef(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      'store-overlay fixed inset-0 z-50 bg-black/50 backdrop-blur-xs',
      className
    )}
    {...props}
  />
));
DialogOverlay.displayName = 'DialogOverlay';

export const DialogContent = React.forwardRef(
  ({ className, children, hideClose = false, ...props }, ref) => {
    const { t } = useTranslation();
    const focusProps = useReturnFocus();
    return (
      <DialogPrimitive.Portal>
        <DialogOverlay />
        <DialogPrimitive.Content
          {...focusProps}
          ref={ref}
          className={cn(
            'store-dialog fixed left-1/2 bottom-0 md:bottom-auto md:top-1/2 z-50 w-full max-w-[980px] -translate-x-1/2 md:-translate-y-1/2 max-h-[94dvh] md:max-h-[90vh] overflow-hidden rounded-t-3xl md:rounded-2xl border border-border bg-card shadow-2xl flex flex-col focus:outline-none',
            className
          )}
          {...props}
        >
          {children}
          {!hideClose && (
            <DialogPrimitive.Close
              className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-xs transition-colors hover:bg-secondary cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring"
              aria-label={t('close')}
            >
              <X className="h-5 w-5" />
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    );
  }
);
DialogContent.displayName = 'DialogContent';
