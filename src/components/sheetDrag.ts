import { useCallback } from 'react';

// Decide at the beginning of the gesture whether the scroll view or the sheet owns it.
export function enableSheetDrag(sheet: HTMLElement, dismiss: () => void | boolean) {
  let height = 1;
  let startX = 0, startY = 0, distance = 0, lastTime = 0, speed = 0;
  let state: 'idle' | 'pending' | 'drag' | 'outside' = 'idle';
  const shade = sheet.closest<HTMLElement>('.task-create-overlay,.avatar-edit-overlay') ?? sheet;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let handle = false;
  function reset() {
    sheet.style.transform = sheet.style.animation = sheet.style.transition = '';
    shade.style.removeProperty('--sheet-shade');
    delete shade.dataset.dragging;
    delete sheet.dataset.releaseMs;
  }
  const outside = (x: number, y: number) => {
    const rect = sheet.getBoundingClientRect();
    return x < rect.left || x > rect.right || y < rect.top || y > rect.bottom;
  };
  function begin(x: number, y: number, target: EventTarget | null) {
    state = 'idle';
    if (document.getSelection()?.isCollapsed === false || sheet.dataset.closing || sheet.dataset.releaseMs) return;
    handle = target instanceof Element && !!target.closest('[class*="grip"],[class*="grabber"],[class*="handle"]');
    for (let el = target as HTMLElement | null; el && el !== sheet; el = el.parentElement) {
      if ((!handle && el.scrollTop > 0) || el.matches('input,textarea,select,label,[contenteditable=true],[role=slider],.journey-wheels')) return;
    }
    state = outside(x, y) ? 'outside' : (handle || sheet.scrollTop <= 0) ? 'pending' : 'idle';
    startX = x;
    startY = y;
    speed = distance = 0;
    lastTime = performance.now();
  }
  function move(x: number, y: number) {
    const dy = y - startY;
    if (state === 'pending') {
      if (document.getSelection()?.isCollapsed === false) { state = 'idle'; return; }
      if (Math.abs(dy) < 5 && Math.abs(x-startX) < 5) return;
      if (Math.abs(dy) <= Math.abs(x-startX) || (!handle && (dy < 0 || sheet.scrollTop > 0))) {
        state = 'idle';
        return;
      }
      const active = document.activeElement;
      if (dy>0 && active instanceof HTMLElement && sheet.contains(active) &&
          active.matches('input,textarea,[contenteditable=true]')) {
        if (dy<16) return;
        state='idle';
        active.blur();
        return;
      }
      state = 'drag';
      height = Math.max(1, sheet.clientHeight);
      shade.dataset.dragging = 'true';
      sheet.style.animation = 'none';
      sheet.style.transition = 'none';
    }
    if (state !== 'drag') return;
    const now = performance.now();
    speed = (dy - distance) / Math.max(1, now - lastTime);
    lastTime = now;
    distance = dy < 0 ? -12 * (1 - Math.exp(dy/60)) : dy;
    shade.style.setProperty('--sheet-shade', String(Math.max(0, 1 - Math.max(0,distance) / height)));
    sheet.style.transform = `translateY(${distance}px)`;
  }
  function finish(cancelled = false) {
    const dragging = state === 'drag';
    state = 'idle';
    if (!dragging) return;
    const velocity = performance.now() - lastTime < 100 ? Math.max(0, speed) : 0;
    const flick = distance > 32 && velocity > .65;
    delete shade.dataset.dragging;
    if (!cancelled && (distance >= Math.min(120, height * .2) || flick)) {
      const duration = Math.max(100, Math.min(300, (height-distance) / (1.2 + velocity)));
      sheet.dataset.releaseMs = String(duration);
      if (dismiss() !== false) {
        shade.style.setProperty('--sheet-shade', '0');
        return;
      }
    }
    delete sheet.dataset.releaseMs;
    shade.style.removeProperty('--sheet-shade');
    sheet.style.transition = reduced() ? 'none' : 'transform 260ms cubic-bezier(.2,.8,.2,1)';
    sheet.style.transform = '';
  }
  function touchStart(e: TouchEvent) {
    if (e.touches.length !== 1) return finish(true);
    begin(e.touches[0].clientX, e.touches[0].clientY, e.target);
  }
  function touchMove(e: TouchEvent) {
    if (!e.cancelable || e.touches.length !== 1) return finish(true);
    move(e.touches[0].clientX, e.touches[0].clientY);
    if (state === 'drag') e.preventDefault();
  }
  function touchEnd(e: TouchEvent) {
    const point = e.changedTouches[0];
    const tap = state === 'outside' && outside(point.clientX, point.clientY)
      && Math.hypot(point.clientX-startX,point.clientY-startY) < 12;
    if ((tap || state === 'drag') && e.cancelable) e.preventDefault();
    finish();
    if (tap) dismiss();
  }
  function pointerDown(e: PointerEvent) {
    if (e.pointerType !== 'touch' && e.button === 0) begin(e.clientX, e.clientY, e.target);
  }
  function pointerMove(e: PointerEvent) {
    if (e.pointerType === 'touch' || !(e.buttons & 1)) return;
    move(e.clientX, e.clientY);
    if (state === 'drag') sheet.setPointerCapture(e.pointerId);
  }
  function pointerUp(e: PointerEvent) {
    if (e.pointerType !== 'touch') finish(e.type === 'pointercancel');
  }
  const events = new AbortController();
  const options = { signal: events.signal };
  sheet.addEventListener('touchstart', touchStart, options);
  sheet.addEventListener('touchmove', touchMove, {...options, passive:false});
  sheet.addEventListener('touchend', touchEnd, {...options, passive:false});
  sheet.addEventListener('touchcancel', () => finish(true), options);
  sheet.addEventListener('pointerdown', pointerDown, options);
  sheet.addEventListener('pointermove', pointerMove, options);
  sheet.addEventListener('pointerup', pointerUp, options);
  sheet.addEventListener('pointercancel', pointerUp, options);
  sheet.addEventListener('close', reset, options);
  return () => { events.abort(); reset(); };
}

// React 19 callback refs release listeners when a conditional sheet unmounts.
export function useDraggableDialog(ref: {current: HTMLDialogElement | null}) {
  return useCallback((node: HTMLDialogElement | null) => {
    ref.current = node;
    if (!node) return;
    const detach = enableSheetDrag(node, () => {
      const close = () => {
        if (node.open && node.dispatchEvent(new Event('cancel', {cancelable: true}))) node.close();
      };
      if (!node.dataset.releaseMs || node.classList.contains('motion-sheet') || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        close();
        return;
      }
      node.dataset.closing = 'true';
      const exit = node.animate([{transform:node.style.transform},{transform:'translateY(100%)'}],
        {duration:Number(node.dataset.releaseMs), easing:'cubic-bezier(.2,.8,.2,1)', fill:'forwards'});
      exit.onfinish = () => {
        delete node.dataset.closing;
        close();
        exit.cancel();
        // A nested atlas page may handle cancel by going back within the same dialog.
        if (node.open) {
          node.style.transform = '';
          node.style.removeProperty('--sheet-shade');
          delete node.dataset.releaseMs;
        }
      };
    });
    return () => {
      detach();
      ref.current = null;
    };
  }, [ref]);
}
