let cancelOpening: (() => void) | undefined;

export function showOpening() {
  const screen = document.getElementById('arcana-boot');
  const logo = screen?.querySelector('img');
  if (!screen || !logo) return;

  const elapsed = screen.hidden ? 0 : performance.now();
  cancelOpening?.();
  document.documentElement.classList.add('opening');
  screen.classList.remove('exiting');
  screen.hidden = false;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hold = Math.max(150, (reduced ? 450 : 500) - elapsed);
  let timer: number;
  const finish = () => {
    clearTimeout(timer);
    logo.removeEventListener('transitionend', finish);
    screen.hidden = true;
    document.documentElement.classList.remove('opening');
    cancelOpening = undefined;
  };

  timer = window.setTimeout(() => {
    if (reduced) return finish();
    // Keep opacity at zero even after hiding, until a new launch starts.
    logo.addEventListener('transitionend', finish);
    screen.classList.add('exiting');
    timer = window.setTimeout(finish, 400);
  }, hold);
  cancelOpening = finish;
  return finish;
}
