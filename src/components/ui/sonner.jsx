import React from 'react';
import { Toaster as Sonner } from 'sonner';

export function Toaster(props) {
  return (
    <Sonner
      position="bottom-center"
      toastOptions={{
        className:
          'rounded-full border border-border bg-primary text-primary-foreground shadow-lg font-sans text-sm',
      }}
      {...props}
    />
  );
}
