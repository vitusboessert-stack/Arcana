import { flushSync } from 'react-dom';

let pending: ViewTransition | undefined;

// Keep the dock in the same full-viewport snapshot as the page it belongs to.
export function navigatePage(change: () => void, back = false, origin?: DOMRect, entry: 'open' | 'realm' | 'settings' = 'open') {
  if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    change();
    return;
  }
  if (!document.startViewTransition) {
    const viewport = document.querySelector<HTMLElement>('.game-shell');
    if (!viewport?.animate) return change();
    // Older WebKit can blend the two pages without a snapshot.
    viewport.getAnimations().forEach(animation => animation.cancel());
    const exit = viewport.animate([{opacity:1},{opacity:.3}], {duration:entry === 'realm' ? 155 : entry === 'settings' ? 105 : back ? 70 : 80,easing:'ease-in'});
    void exit.finished.then(() => {
      flushSync(change);
      viewport.animate([{opacity:.3},{opacity:1}], {duration:entry === 'realm' ? 345 : entry === 'settings' ? 215 : back ? 140 : 160,easing:'ease-out'});
    }, () => {});
    return;
  }
  if (document.documentElement.dataset.pageMotion === 'village' && !pending) return;
  pending?.skipTransition();
  pending = undefined;
  const root = document.documentElement;
  root.dataset.pageMotion = origin ? 'village' : back ? 'back' : entry;
  if (origin) {
    const x = origin.x + origin.width / 2;
    const y = origin.y + origin.height / 2;
    const radius = Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    root.style.setProperty('--place-radius', Math.ceil(radius)+'px');
    root.style.setProperty('--place-center', x + 'px ' + y + 'px');
  }
  // The browser freezes the outgoing snapshot. Clip the live app first so
  // weather, fire and the pennant keep moving until the iris closes.
  const app = document.getElementById('root');
  if (origin && app) {
    const closing = app.animate([
      {clipPath:'circle(var(--place-radius) at var(--place-center))'},
      {clipPath:'circle(0px at var(--place-center))'}
    ], {duration:900,easing:'cubic-bezier(.42,0,.58,1)',fill:'forwards'});
    const reveal = () => startTransition(() => {
      closing.cancel();
      change();
    });
    void closing.finished.then(reveal, reveal);
    return;
  }
  startTransition(change);
}

function startTransition(change: () => void) {
  const root = document.documentElement;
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
