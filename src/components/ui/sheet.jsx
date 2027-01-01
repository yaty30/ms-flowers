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
        'flex items-center justify-between border-b border-border px-5 py-4 sm:px-6',
        className
      )}
      {...props}
    >
      {children}
      <DialogPrimitive.Close
        className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-md text-foreground/80 transition-colors duration-150 hover:text-foreground cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={t('closeDrawer')}
      >
        <X className="h-5 w-5" strokeWidth={1.5} />
      </DialogPrimitive.Close>
    </div>
  );
}
