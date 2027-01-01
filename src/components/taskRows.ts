import {useCallback, useState, useLayoutEffect, useRef} from 'react';

// Engine drafts replace task objects. A cached row must still act on the latest
// committed save, including after an undo or a change elsewhere in the list.
export function useRowAction<T extends unknown[]>(action: (...args: T) => void) {
  const latest = useRef(action);
  useLayoutEffect(() => { latest.current = action; });
  return useCallback((...args: T) => latest.current(...args), []);
}

// Only used for flat props and JSON task records. Compare arrays directly
// instead of serializing long histories or generating per-row cache keys.
export function sameRow(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length &&
    a.every((item, i) => item === b[i] || sameRow(item, b[i]));
  if (Array.isArray(b)) return false;
  const left = a as Record<string, unknown>;
  const right = b as Record<string, unknown>;
  const keys = Object.keys(left);
  return keys.length === Object.keys(right).length && keys.every(key =>
    Object.hasOwn(right, key) && sameRow(left[key], right[key]));
}

export type Present = (update: () => void) => void;
export const immediate: Present = update => update();

// The action writes storage before returning. Only visual updates are queued.
// Keep the old snapshot inaccessible until React has committed the new one.
export function useCheckTransition() {
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  useLayoutEffect(() => {
    if (!pending) {
      busy.current = false;
      return;
    }
    const guard = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest('.game-shell')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    document.addEventListener('click', guard, true);
    return () => document.removeEventListener('click', guard, true);
  }, [pending]);

  function submit(action: (present: Present) => void) {
    if (busy.current) return;
    busy.current = true;
    const updates: Array<() => void> = [];
    try {
      action(update => updates.push(update));
    } catch (error) {
      busy.current = false;
      throw error;
    }
    if (!updates.length) {
      busy.current = false;
      return;
    }
    setPending(true);
    let frame: number;
    function commit() {
      cancelAnimationFrame(frame);
      clearTimeout(fallback);
      document.removeEventListener('visibilitychange', commit);
      window.removeEventListener('pagehide', commit);
      for (const update of updates) update();
      setPending(false);
    }
    // A hidden or throttled tab may never deliver the next frame.
    const fallback = window.setTimeout(commit, 80);
    document.addEventListener('visibilitychange', commit);
    window.addEventListener('pagehide', commit);
    frame = requestAnimationFrame(() => { frame = requestAnimationFrame(commit); });
  }
  return [pending, submit] as const;
}
