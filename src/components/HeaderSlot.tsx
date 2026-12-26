import { useLayoutEffect, useRef, type ReactElement } from 'react';

// Reserve the actual bar height, including wrapped titles, outside the fixed layer.
export function HeaderSlot({children, className = '', pinned = true}: {
  children: ReactElement; className?: string; pinned?: boolean;
}) {
  const slot = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const host = slot.current;
    const bar = host?.firstElementChild;
    if (!host || !(bar instanceof HTMLElement)) return;
    const measure = () => host.style.setProperty('--bar-height', bar.offsetHeight + 'px');
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    return () => observer.disconnect();
  }, [pinned]);
  return pinned ? <div ref={slot} className={'header-slot ' + className}>{children}</div> : children;
}
