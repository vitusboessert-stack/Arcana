let cancelOpening: (() => void) | undefined;

export function showOpening() {
  const screen = document.getElementById('arcana-boot');
  const logo = screen?.querySelector('svg');
  if (!screen || !logo) return;

  const elapsed = screen.hidden ? 0 : performance.now();
  cancelOpening?.();
  document.documentElement.classList.add('opening');
  screen.hidden = false;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hold = Math.max(150, (reduced ? 450 : 500) - elapsed);
  let fade: Animation | undefined;
  const finish = () => {
    clearTimeout(timer);
    screen.hidden = true;
    fade?.cancel();
    document.documentElement.classList.remove('opening');
    cancelOpening = undefined;
  };

  const timer = window.setTimeout(() => {
    if (reduced) return finish();
    // Keep the backdrop opaque until the letter has completely disappeared.
    fade = logo.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 300, easing: 'ease-in-out', fill: 'forwards',
    });
    fade.onfinish = finish;
  }, hold);
  cancelOpening = finish;
  return finish;
}
