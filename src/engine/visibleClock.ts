// Align to wall time and catch up once after background suspension, never replay missed ticks.
export function visibleClock(callback: () => void, period = 60_000, origin = 0) {
  let timer: number | undefined;
  function schedule() {
    if (!document.hidden) {
      const delay = period - ((Date.now() - origin) % period + period) % period;
      timer = window.setTimeout(sync, delay);
    }
  }
  function sync() {
    window.clearTimeout(timer);
    if (document.hidden) return;
    schedule();
    callback();
  }
  schedule();
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pageshow', sync);
  window.addEventListener('focus', sync);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener('visibilitychange', sync);
    window.removeEventListener('pageshow', sync);
    window.removeEventListener('focus', sync);
  };
}
