import { scenesReady } from './sceneImages';

let cancelOpening: (() => void) | undefined;

const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));

async function prepareScreen(root: HTMLElement) {
  // Allow React's layout effects (including iOS dock measurement) to commit.
  await frame();
  const images = Array.from(root.querySelectorAll('img')).filter(img => img.getClientRects().length);

  // CSS scenery and SVG sprites aren't included in document.images.
  const urls = new Set<string>();
  for (const node of root.querySelectorAll<SVGImageElement>('svg image')) {
    if (node.getClientRects().length && node.href.baseVal) urls.add(node.href.baseVal);
  }
  for (const node of root.querySelectorAll<HTMLElement>('[style*="background-image"]')) {
    if (!node.getClientRects().length) continue;
    for (const match of node.style.backgroundImage.matchAll(/url\("([^"]+)"\)/g)) {
      urls.add(match[1]);
    }
  }
  for (const url of urls) {
    const img = new Image();
    img.src = url;
    images.push(img);
  }

  // Flush layout so fonts used by this screen are included in fonts.ready.
  root.getBoundingClientRect();
  await Promise.allSettled([scenesReady, document.fonts.ready, ...images.map(img => img.decode())]);
  // Let final font metrics, ResizeObservers and decoded textures reach a paint.
  await frame();
  await frame();
}

export function showOpening() {
  const screen = document.getElementById('arcana-boot');
  const root = document.getElementById('root');
  if (!screen || !root) return;

  const initial = !screen.hidden && !cancelOpening;
  const started = performance.now();
  cancelOpening?.();
  document.documentElement.classList.add('opening');
  screen.hidden = false;

  let fade: Animation | undefined;
  // An interrupted launch resumes in place. A warm return after completion
  // leaves the mounted destination alone and never replays the splash.
  const syncVisibility = () => {
    if (document.hidden) fade?.pause();
    else if (fade?.playState === 'paused') fade.play();
  };
  const cancel = () => {
    document.removeEventListener('visibilitychange', syncVisibility);
    screen.hidden = true;
    fade?.cancel();
    document.documentElement.classList.remove('opening');
    cancelOpening = undefined;
  };
  cancelOpening = cancel;

  const reveal = async () => {
    const native = initial && import.meta.env.MODE === 'ios' ? import('../native/handoff.js') : null;
    await prepareScreen(root);
    if (cancelOpening !== cancel) return;
    if (native) await (await native).handoff();
    if (cancelOpening !== cancel) return;
    const shownAt = initial ? (performance.getEntriesByName('arcana-splash')[0]?.startTime ?? started) : started;
    const logo = screen.querySelector('svg');
    if (logo && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // The matching solid gray beneath the artwork stays opaque.
      fade = logo.animate([{ opacity: 1 }, { opacity: 0 }], {
        delay: Math.max(0, 500 - (performance.now() - shownAt)),
        duration: 500, easing: 'ease-out', fill: 'forwards',
      });
      document.addEventListener('visibilitychange', syncVisibility);
      syncVisibility();
      await fade.finished.catch(() => {});
    }
    if (cancelOpening !== cancel) return;
    cancel();
    document.dispatchEvent(new Event('arcana:opened'));
  };

  void reveal();
  return cancel;
}
