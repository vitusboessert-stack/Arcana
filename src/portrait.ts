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
  // Let CSS apply the portrait layout in the same style pass as the
  // viewport change. iOS may deliver the angle and resize in either order.
  const rememberSide = () => {
    const angle = window.orientation ?? orientation?.angle ?? 0;
    if (angle === 90) root.dataset.portrait = 'left';
    else if (angle === -90 || angle === 270) root.dataset.portrait = 'right';
    else root.dataset.portrait ??= 'left';
  };
  rememberSide();
  window.addEventListener('orientationchange', rememberSide);
  window.addEventListener('resize', rememberSide);
  orientation?.addEventListener('change', rememberSide);
  window.addEventListener('pageshow', rememberSide);
}
