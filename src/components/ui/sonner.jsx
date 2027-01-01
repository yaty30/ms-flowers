import React from 'react';
import { Toaster as Sonner } from 'sonner';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
} from 'lucide-react';

export function Toaster(props) {
  return (
    <Sonner
      position="bottom-center"
      duration={3000}
      gap={10}
      offset={{ bottom: 'calc(24px + env(safe-area-inset-bottom))' }}
      mobileOffset={{
        bottom: 'calc(20px + env(safe-area-inset-bottom))',
        left: '16px',
        right: '16px',
      }}
      icons={{
        success: (
          <CheckCircle2
            className="h-[18px] w-[18px] shrink-0 text-olive"
            strokeWidth={1.5}
          />
        ),
        error: (
          <AlertCircle
            className="h-[18px] w-[18px] shrink-0 text-[#A34B3F]"
            strokeWidth={1.5}
          />
        ),
        warning: (
          <AlertTriangle
            className="h-[18px] w-[18px] shrink-0 text-[#A47A3C]"
            strokeWidth={1.5}
          />
        ),
        info: (
          <Info
            className="h-[18px] w-[18px] shrink-0 text-botanical"
            strokeWidth={1.5}
          />
        ),
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'ms-toast flex w-full max-w-[400px] items-center gap-3 rounded-[8px] border border-border bg-background px-4 py-3 font-sans text-[13.5px] font-medium leading-snug text-foreground shadow-[0_12px_32px_-8px_rgba(47,53,46,0.14),0_2px_8px_-2px_rgba(47,53,46,0.06)]',
          content: 'flex-1 min-w-0',
          title: 'text-[13.5px] font-medium text-foreground',
          description: 'mt-0.5 text-[12px] font-normal text-muted-foreground',
          icon: 'flex shrink-0 items-center justify-center',
          actionButton:
            'ml-auto inline-flex shrink-0 items-center gap-1 rounded-[6px] px-2 py-1 text-[13px] font-medium text-botanical transition-colors duration-150 hover:text-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
          cancelButton:
            'ml-2 inline-flex shrink-0 items-center rounded-[6px] px-2 py-1 text-[12px] font-normal text-muted-foreground transition-colors duration-150 hover:text-foreground cursor-pointer',
        },
      }}
      {...props}
    />
  );
}
