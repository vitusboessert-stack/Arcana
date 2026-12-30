import { useState, useLayoutEffect } from 'react';

// Navigation state lives only for this app session, outside the saved game.
const values = new Map<string, unknown>();
export function useView<T>(key: string, initial: T | (() => T)) {
  const state = useState<T>(() =>
    values.has(key)
      ? (values.get(key) as T)
      : typeof initial === 'function'
        ? (initial as () => T)()
        : initial,
  );
  useLayoutEffect(() => {
    values.set(key, state[0]);
  }, [key, state[0]]);
  return state;
}
export const pageOffsets = new Map<string, number>();
export function clearViews() {
  values.clear();
  pageOffsets.clear();
}
