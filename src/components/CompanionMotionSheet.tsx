import { useLayoutEffect, useRef, type ReactNode } from 'react';

export function CompanionMotionSheet({ label, labelledBy, className = '', onClose, children }: {
  label?: string;
  labelledBy?: string;
  className?: string;
  onClose: () => void;
  children: (dismiss: (afterClose?: () => void) => void) => ReactNode;
}) {
  const panel = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    if (!panel.current?.open) panel.current?.showModal();
  }, []);

  function dismiss(afterClose?: () => void) {
    const dialog = panel.current;
    if (!dialog || dialog.dataset.closing) return;
    const close = () => {
      if (panel.current !== dialog) return;
      onClose();
      afterClose?.();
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
    void animation.finished.then(close, close);
  }

  return <dialog ref={panel} className={`companion-sheet ${className}`} aria-label={label} aria-labelledby={labelledBy}
    onCancel={(event) => { event.preventDefault(); dismiss(); }}
    onClick={(event) => { if (event.target === event.currentTarget) dismiss(); }}>
    {children(dismiss)}
  </dialog>;
}
