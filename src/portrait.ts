// Some standalone browsers ignore manifest.orientation or require fullscreen.
export function keepPortrait() {
  const standalone = matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone;
  if (!standalone) return;

  const orientation = screen.orientation as (ScreenOrientation & {
    lock?: (mode: 'portrait-primary') => Promise<void>;
  }) | undefined;
  const lock = () => {
    if (!document.hidden) orientation?.lock?.('portrait-primary').catch(() => {});
  };
  lock();
  document.addEventListener('visibilitychange', lock);
  window.addEventListener('pageshow', lock);

  if (!/iPhone|iPod|Android.*Mobile/.test(navigator.userAgent)) return;
  const root = document.documentElement;
  const update = () => {
    // A keyboard can make the viewport wide without rotating the phone.
    const angle = window.orientation ?? orientation?.angle ?? 0;
    if (Math.abs(angle) % 180 === 90 && innerWidth > innerHeight) {
      root.dataset.portrait = angle === 90 ? 'left' : 'right';
    } else {
      delete root.dataset.portrait;
    }
  };
  update();
  window.addEventListener('orientationchange', update);
  orientation?.addEventListener('change', update);
  window.addEventListener('resize', update);
  window.addEventListener('pageshow', update);
}
