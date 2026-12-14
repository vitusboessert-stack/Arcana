import { useLayoutEffect, useRef, type ReactNode } from 'react';

export function CompanionMotionSheet({ label, labelledBy, className = '', silentClose = false, onClose, children }: {
  label?: string;
  labelledBy?: string;
  className?: string;
  silentClose?: boolean;
  onClose: () => void;
  children: (dismiss: (afterClose?: () => void) => void) => ReactNode;
}) {
  const panel = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = panel.current;
    if (!dialog || dialog.open) return;
    openMotionSheet(dialog);
    dialog.querySelector<HTMLElement>('[data-sheet-autofocus]')?.focus({ preventScroll: true });
  }, []);

  function dismiss(afterClose?: () => void) {
    const dialog = panel.current;
    if (!dialog) return;
    dismissMotionSheet(dialog, () => {
      if (panel.current !== dialog) return;
      onClose();
      afterClose?.();
    });
  }

  return <dialog ref={panel} className={`motion-sheet ${className}`} aria-label={label} aria-labelledby={labelledBy}
    data-ui-close-sound={silentClose ? "off" : undefined}
    onCancel={(event) => { event.preventDefault(); dismiss(); }}
    onClick={(event) => { if (event.target === event.currentTarget) dismiss(); }}>
    {children(dismiss)}
  </dialog>;
}


const sheetTriggers = new WeakMap<HTMLDialogElement, HTMLElement>();

export function openMotionSheet(dialog: HTMLDialogElement, trigger = document.activeElement) {
  if (dialog.open) return;
  if (trigger instanceof HTMLElement) sheetTriggers.set(dialog, trigger);
  dialog.showModal();
}

export function dismissMotionSheet(dialog: HTMLDialogElement, onClose?: () => void) {
  if (!dialog.open || dialog.dataset.closing) return;

  const close = () => {
    if (!dialog.isConnected || !dialog.open) return;
    dialog.close();
    const trigger = sheetTriggers.get(dialog);
    sheetTriggers.delete(dialog);
    if (trigger?.isConnected && !trigger.matches(':disabled')) trigger.focus({ preventScroll: true });
    delete dialog.dataset.closing;
    onClose?.();
  };
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !dialog.animate) {
    close();
    return;
  }

  const start = getComputedStyle(dialog).transform;
  dialog.dataset.closing = 'true';
  const animation = dialog.animate(
    [{ transform: start }, { transform: 'translateY(100%)' }],
    { duration: 440, easing: 'cubic-bezier(.4, 0, .6, 1)', fill: 'forwards' },
  );
  const finish = () => {
    close();
    animation.cancel();
  };
  void animation.finished.then(finish, finish);
}
