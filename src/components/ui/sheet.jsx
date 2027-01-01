import { useTranslation } from 'react-i18next';
import React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { useReturnFocus } from './useReturnFocus';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;
export const SheetTitle = DialogPrimitive.Title;
export const SheetDescription = DialogPrimitive.Description;

export const SheetContent = React.forwardRef(
  ({ className, children, side = 'right', ...props }, ref) => {
    const focusProps = useReturnFocus();
    return (
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="store-overlay fixed inset-0 z-50 bg-black/45 backdrop-blur-xs" />
        <DialogPrimitive.Content
          {...focusProps}
          ref={ref}
          className={cn(
            'store-sheet fixed z-50 flex flex-col bg-card shadow-2xl focus:outline-none',
            side === 'right' &&
              'inset-y-0 right-0 h-full w-full max-w-[430px] border-l border-border',
            side === 'left' &&
              'store-sheet-left inset-y-0 left-0 h-full w-[85vw] max-w-[340px] border-r border-border',
            className
          )}
          {...props}
        >
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    );
  }
);
SheetContent.displayName = 'SheetContent';

export function SheetHeader({ className, children, ...props }) {
  const { t } = useTranslation();
  return (
    <div
      className={cn(
        'flex items-center justify-between border-b border-border px-5 py-4',
        className
      )}
      {...props}
    >
      {children}
      <DialogPrimitive.Close
        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring"
        aria-label={t('closeDrawer')}
      >
        <X className="h-5 w-5" />
      </DialogPrimitive.Close>
    </div>
  );
}
