import { flushSync } from 'react-dom';

let pending: ViewTransition | undefined;

// Keep the dock in the same full-viewport snapshot as the page it belongs to.
export function navigatePage(change: () => void, back = false, origin?: DOMRect, entry: 'open' | 'realm' = 'open') {
  if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    change();
    return;
  }
  if (!document.startViewTransition) {
    const viewport = document.querySelector<HTMLElement>('.game-shell');
    if (!viewport?.animate) return change();
    // Older WebKit can blend the two pages without a snapshot.
    viewport.getAnimations().forEach(animation => animation.cancel());
    const exit = viewport.animate([{opacity:1},{opacity:.3}], {duration:entry === 'realm' ? 190 : 130,easing:'ease-in'});
    void exit.finished.then(() => {
      flushSync(change);
      viewport.animate([{opacity:.3},{opacity:1}], {duration:entry === 'realm' ? 410 : 270,easing:'ease-out'});
    }, () => {});
    return;
  }
  pending?.skipTransition();
  const root = document.documentElement;
  root.dataset.pageMotion = origin ? 'village' : back ? 'back' : entry;
  if (origin) {
    const x = origin.x + origin.width / 2;
    const y = origin.y + origin.height / 2;
    // Use the farthest corner so the iris starts moving immediately.
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty('--place-center', x + 'px ' + y + 'px');
    root.style.setProperty('--place-radius', Math.ceil(radius) + 'px');
  }
  const transition = document.startViewTransition(() => flushSync(change));
  pending = transition;
  // Backgrounding or a second tap may skip the snapshots while the update still commits.
  void transition.ready.catch(() => {});
  const clear = () => {
    if (transition !== pending) return;
    pending = undefined;
    delete root.dataset.pageMotion;
    root.style.removeProperty('--place-center');
    root.style.removeProperty('--place-radius');
  };
  void transition.finished.then(clear, clear);
}
