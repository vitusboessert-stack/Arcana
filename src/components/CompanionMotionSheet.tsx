import { enableSheetDrag } from './sheetDrag';
import { useLayoutEffect, useRef, type ReactNode } from 'react';

export function CompanionMotionSheet({ label, labelledBy, className = '', dragToClose = true, canDismiss, onClose, children }: {
  canDismiss?: () => boolean;
  dragToClose?: boolean; label?: string;
  labelledBy?: string;
  className?: string;
  onClose: () => void;
  children: (dismiss: (afterClose?: () => void) => void) => ReactNode;
}) {
  const guard = useRef(canDismiss);
  useLayoutEffect(() => { guard.current = canDismiss; }, [canDismiss]);
  const latestClose = useRef(onClose);
  useLayoutEffect(() => { latestClose.current = onClose; }, [onClose]);
  const panel = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = panel.current;
    if (!dialog || dialog.open) return;
    openMotionSheet(dialog);
    dialog.querySelector<HTMLElement>('[data-sheet-autofocus]')?.focus({ preventScroll: true });
  }, []);

  useLayoutEffect(() => {
    const dialog = panel.current;
    if (dragToClose && dialog) return enableSheetDrag(dialog, () => dismiss());
  }, [dragToClose]);

  function dismiss(afterClose?: () => void) {
    const dialog = panel.current;
    if (!dialog || (!afterClose && guard.current?.() === false)) return false;
    dismissMotionSheet(dialog, () => {
      if (panel.current !== dialog) return;
      latestClose.current();
      afterClose?.();
    });
  }

  return <dialog ref={panel} className={`motion-sheet ${className}`} aria-label={label} aria-labelledby={labelledBy}

    onCancel={(event) => { event.preventDefault(); dismiss(); }}
    onClick={(event) => { if (event.target !== event.currentTarget) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (!dragToClose || event.clientY < rect.top || event.clientY > rect.bottom ||
          event.clientX < rect.left || event.clientX > rect.right) dismiss(); }}>
    {children(dismiss)}
  </dialog>;
}


const sheetTriggers = new WeakMap<HTMLDialogElement, HTMLElement>();

export function openMotionSheet(dialog: HTMLDialogElement, trigger = document.activeElement) {
  if (dialog.open) return;
  if (trigger instanceof HTMLElement) sheetTriggers.set(dialog, trigger);
  // Keep the sheet still after the village iris finishes and its page marker clears.
  dialog.toggleAttribute('data-iris-entry', document.documentElement.dataset.pageMotion === 'village');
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
  const dragged = dialog.style.transform !== '';
  const remaining = dialog.getBoundingClientRect().height - (dragged ? new DOMMatrix(start).m42 : 0);
  dialog.dataset.closing = 'true';
  const animation = dialog.animate(
    [{ transform: start }, { transform: 'translateY(100%)' }],
    { duration: Number(dialog.dataset.releaseMs) || (dragged ? Math.max(120, Math.min(280, remaining * .55)) : 210), easing: dragged ? 'ease-out' : 'cubic-bezier(.4, 0, .6, 1)', fill: 'forwards' },
  );
  const finish = () => {
    close();
    animation.cancel();
  };
  void animation.finished.then(finish, finish);
}
