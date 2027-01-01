import { useLayoutEffect, useRef } from 'react';

export default function useDialog(open, onClose) {
  const ref = useRef(null);
  const closing = useRef(false);

  useLayoutEffect(() => {
    if (!open) return;
    const dialog = ref.current;
    closing.current = false;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);

  function close(event) {
    event?.preventDefault();
    if (closing.current) return;
    closing.current = true;
    const dialog = ref.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onClose();
      return;
    }
    const drawer = dialog.classList.contains('drawer-overlay');
    dialog.firstElementChild.inert = true;
    const options = { duration: drawer ? 250 : 190, easing: 'ease-in', fill: 'forwards' };
    dialog.firstElementChild.animate(
      { translate: drawer ? '100% 0' : '0 18px' }, options
    );
    const fade = dialog.animate({ opacity: 0 }, options);
    fade.finished.then(onClose, onClose);
  }

  return { ref, close };
}
