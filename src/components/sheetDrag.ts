import { useCallback } from 'react';

// Decide at the beginning of the gesture whether the scroll view or the sheet owns it.
export function enableSheetDrag(sheet: HTMLElement, dismiss: () => void) {
  let startX = 0, startY = 0, distance = 0, lastTime = 0, speed = 0;
  let state: 'idle' | 'pending' | 'drag' | 'outside' = 'idle';
  const outside = (x: number, y: number) => {
    const rect = sheet.getBoundingClientRect();
    return x < rect.left || x > rect.right || y < rect.top || y > rect.bottom;
  };
  function begin(x: number, y: number, target: EventTarget | null) {
    state = 'idle';
    for (let el = target as HTMLElement | null; el && el !== sheet; el = el.parentElement) {
      if (el.scrollTop > 0 || el.matches('textarea,select,input[type="range"]')) return;
    }
    if (sheet.dataset.closing) return;
    state = outside(x, y) ? 'outside' : sheet.scrollTop <= 0 ? 'pending' : 'idle';
    startX = x;
    startY = y;
    speed = distance = 0;
    lastTime = performance.now();
  }
  function move(x: number, y: number) {
    const dy = y - startY;
    if (state === 'pending') {
      if (Math.abs(dy) < 5 && Math.abs(x-startX) < 5) return;
      if (dy <= Math.abs(x-startX) || sheet.scrollTop > 0) {
        state = 'idle';
        return;
      }
      state = 'drag';
      sheet.style.animation = 'none';
      sheet.style.transition = 'none';
    }
    if (state !== 'drag') return;
    const now = performance.now();
    speed = (dy - distance) / Math.max(1, now - lastTime);
    lastTime = now;
    distance = Math.max(0, dy);
    sheet.style.transform = `translateY(${distance}px)`;
  }
  function finish(cancelled = false) {
    const dragging = state === 'drag';
    state = 'idle';
    if (!dragging) return;
    const flick = distance > 32 && speed > .65 && performance.now() - lastTime < 100;
    if (!cancelled && (distance >= Math.min(120, sheet.clientHeight * .2) || flick)) {
      dismiss();
      return;
    }
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      sheet.style.transition = 'transform 240ms cubic-bezier(.2,.8,.25,1)';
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
  sheet.addEventListener('close', () => {
    sheet.style.transform = sheet.style.animation = sheet.style.transition = '';
  }, options);
  return () => events.abort();
}

// React 19 callback refs release listeners when a conditional sheet unmounts.
export function useDraggableDialog(ref: {current: HTMLDialogElement | null}) {
  return useCallback((node: HTMLDialogElement | null) => {
    ref.current = node;
    if (!node) return;
    const detach = enableSheetDrag(node, () => {
      if (node.dispatchEvent(new Event('cancel', {cancelable: true}))) node.close();
    });
    return () => {
      detach();
      ref.current = null;
    };
  }, [ref]);
}
