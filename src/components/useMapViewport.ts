import { useEffect, useRef, useState } from 'react';

const WIDTH = 544;
const HEIGHT = 320;
const INITIAL = { x: 0, y: 0, scale: 1 };

function clampView(x: number, y: number, scale: number) {
  return {
    x: Math.max(0, Math.min(WIDTH - WIDTH / scale, x)),
    y: Math.max(0, Math.min(HEIGHT - HEIGHT / scale, y)),
    scale,
  };
}

function touchPair(touches: TouchList, rect: DOMRect) {
  const [a, b] = Array.from(touches);
  return {
    x: ((a.clientX + b.clientX) / 2 - rect.left) / rect.width,
    y: ((a.clientY + b.clientY) / 2 - rect.top) / rect.height,
    gap: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
  };
}

export function useMapViewport() {
  const mapSvgRef = useRef<SVGSVGElement>(null);
  const [view, setView] = useState(INITIAL);
  const viewRef = useRef(view);
  const suppressClickUntil = useRef(0);

  function update(next: typeof INITIAL) {
    viewRef.current = next;
    setView(next);
  }

  useEffect(() => {
    const svg = mapSvgRef.current;
    if (!svg) return;
    let gesture: { pair: ReturnType<typeof touchPair>; origin: typeof INITIAL } | null = null;
    const start = (event: TouchEvent) => {
      if (event.touches.length !== 2) return;
      event.preventDefault();
      gesture = { pair: touchPair(event.touches, svg.getBoundingClientRect()), origin: viewRef.current };
      suppressClickUntil.current = performance.now() + 400;
    };
    const move = (event: TouchEvent) => {
      if (!gesture || event.touches.length !== 2) return;
      event.preventDefault();
      const { pair, origin } = gesture;
      const next = touchPair(event.touches, svg.getBoundingClientRect());
      const scale = Math.max(1, Math.min(3, origin.scale * next.gap / Math.max(1, pair.gap)));
      update(clampView(
        origin.x + WIDTH * (pair.x / origin.scale - next.x / scale),
        origin.y + HEIGHT * (pair.y / origin.scale - next.y / scale),
        scale,
      ));
    };
    const end = () => {
      if (!gesture) return;
      gesture = null;
      suppressClickUntil.current = performance.now() + 400;
    };
    svg.addEventListener('touchstart', start, { passive: false });
    svg.addEventListener('touchmove', move, { passive: false });
    svg.addEventListener('touchend', end);
    svg.addEventListener('touchcancel', end);
    return () => {
      svg.removeEventListener('touchstart', start);
      svg.removeEventListener('touchmove', move);
      svg.removeEventListener('touchend', end);
      svg.removeEventListener('touchcancel', end);
    };
  }, []);

  function zoom(step: number) {
    const { x, y, scale } = viewRef.current;
    const next = Math.max(1, Math.min(3, scale + step));
    update(clampView(x + WIDTH / 2 * (1 / scale - 1 / next), y + HEIGHT / 2 * (1 / scale - 1 / next), next));
  }

  return {
    mapSvgRef,
    viewBox: `${view.x} ${view.y} ${WIDTH / view.scale} ${HEIGHT / view.scale}`,
    scale: view.scale,
    zoom,
    reset: () => update(INITIAL),
    pinClickAllowed: () => performance.now() >= suppressClickUntil.current,
  };
}
