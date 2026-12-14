import { useLayoutEffect, useRef, useState, type ReactElement } from 'react';

interface NavigationFrame {
  id: string;
  motion?: 'open' | 'back';
}

export function NavigationPages({ id, children }: { id: string; children: ReactElement }) {
  const [frame, setFrame] = useState<NavigationFrame>(() => ({ id }));
  const committedContent = useRef(children);
  const track = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const scrollPositions = useRef(new Map<string, number>());

  useLayoutEffect(() => {
    if (frame.id === id) {
      committedContent.current = children;
    } else {
      if (page.current) scrollPositions.current.set(frame.id, page.current.scrollTop);
      const animate = track.current?.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      // Replace the source before painting, so neither edge can reveal it.
      setFrame({ id, motion: animate ? (id === '' ? 'back' : 'open') : undefined });
    }
  }, [children, frame.id, id]);

  useLayoutEffect(() => {
    if (page.current) page.current.scrollTop = scrollPositions.current.get(frame.id) ?? 0;
  }, [frame.id]);

  useLayoutEffect(() => {
    if (!frame.motion || !track.current) return;
    const back = frame.motion === 'back';
    const animation = track.current.animate(
      back
        ? [{ opacity: 0.85 }, { opacity: 1 }]
        : [
            { transform: 'translate3d(8px, 0, 0)', opacity: 0.85 },
            { transform: 'translate3d(0, 0, 0)', opacity: 1 },
          ],
      back
        ? { duration: 1000, easing: 'cubic-bezier(.18, .9, .24, 1)' }
        : { duration: 1000, easing: 'cubic-bezier(.18, .9, .24, 1)' },
    );
    void animation.finished.then(
      () => setFrame(current => current === frame ? { id: frame.id } : current),
      () => {},
    );
    return () => animation.cancel();
  }, [frame]);

  return <div className="navigation-viewport">
    <div className="navigation-track" ref={track}>
      <div key={frame.id} className="navigation-page" data-current="true" ref={page}>
        {id === frame.id ? children : committedContent.current}
      </div>
    </div>
  </div>;
}
