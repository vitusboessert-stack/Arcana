export function showOpening() {
  const mark = document.getElementById('arcana-boot');
  if (!mark) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const elapsed = mark.hidden ? 0 : performance.now();
  document.documentElement.classList.add('opening');
  mark.classList.remove('closing');
  mark.hidden = false;
  const hold = Math.max(0, (reduced ? 450 : 1100) - elapsed);
  const fade = window.setTimeout(() => {
    document.documentElement.classList.remove('opening');
    mark.classList.add('closing');
  }, hold);
  const finish = window.setTimeout(() => {
    mark.hidden = true;
  }, hold + (reduced ? 0 : 350));
  return () => {
    clearTimeout(fade);
    clearTimeout(finish);
  };
}
