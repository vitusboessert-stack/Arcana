import { flushSync } from 'react-dom';

let pending: ViewTransition | undefined;

// Capture only the scroll viewport. The dock and its hit targets stay in place.
export function navigatePage(change: () => void, back = false) {
  if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    change();
    return;
  }
  if (!document.startViewTransition) {
    const viewport = document.querySelector<HTMLElement>('.game-scroll');
    if (!viewport?.animate) return change();
    // Older WebKit can blend the two pages without a snapshot.
    viewport.getAnimations().forEach(animation => animation.cancel());
    const exit = viewport.animate([{opacity:1},{opacity:.3}], {duration:130,easing:'ease-in'});
    void exit.finished.then(() => {
      flushSync(change);
      viewport.animate([{opacity:.3},{opacity:1}], {duration:270,easing:'ease-out'});
    }, () => {});
    return;
  }
  pending?.skipTransition();
  const root = document.documentElement;
  root.dataset.pageMotion = back ? 'back' : 'open';
  const transition = document.startViewTransition(() => flushSync(change));
  pending = transition;
  // Backgrounding or a second tap may skip the snapshots while the update still commits.
  void transition.ready.catch(() => {});
  const clear = () => {
    if (transition !== pending) return;
    pending = undefined;
    delete root.dataset.pageMotion;
  };
  void transition.finished.then(clear, clear);
}
