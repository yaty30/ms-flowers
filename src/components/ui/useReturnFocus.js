import { useRef } from 'react';

// Controlled Radix dialogs can have multiple openers outside their root.
export function useReturnFocus() {
  const opener = useRef(null);
  return {
    onOpenAutoFocus() {
      opener.current = document.activeElement;
    },
    onCloseAutoFocus(event) {
      event.preventDefault();
      opener.current?.focus({ preventScroll: true });
    },
  };
}
