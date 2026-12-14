import { useLayoutEffect, useRef, useState, type ReactElement } from 'react';

const EASING = 'cubic-bezier(0.25, 0.8, 0.25, 1)';

interface Page {
  id: string;
  content: ReactElement;
  offset: number;
}

interface NavigationFrame {
  current: Page;
  previous?: Page;
  back?: boolean;
}

function trackPosition(offset: number) {
  return `translate3d(${-offset * 100}%, 0, 0)`;
}

export function NavigationPages({ id, children }: { id: string; children: ReactElement }) {
  const [frame, setFrame] = useState<NavigationFrame>(() => ({ current: { id, content: children, offset: 0 } }));
  const committedPage = useRef(frame.current);
  const track = useRef<HTMLDivElement>(null);
  const pages = useRef(new Map<string, HTMLDivElement>());
  const scrollPositions = useRef(new Map<string, number>());

  // A new request waits for the current slide to finish. Only the latest destination
  // is used, so rapid taps cannot restart an exit or resurrect a removed page.
  useLayoutEffect(() => {
    if (frame.current.id === id) {
      committedPage.current = { ...frame.current, content: children };
    } else if (!frame.previous && !frame.back) {
      const currentScroller = pages.current.get(frame.current.id);
      if (currentScroller) scrollPositions.current.set(frame.current.id, currentScroller.scrollTop);
      const offset = frame.current.offset;
      const current = { id, content: children, offset };
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !track.current?.animate) {
        setFrame({ current });
      } else if (id === '') {
        // On back, only the destination is rendered from the first frame.
        setFrame({ current: { ...current, offset: 0 }, back: true });
      } else {
        setFrame({ current: { ...current, offset: offset + 1 }, previous: committedPage.current });
      }
    }
  }, [children, frame.current, frame.previous, frame.back, id]);

  useLayoutEffect(() => {
    const current = pages.current.get(frame.current.id);
    if (!current) return;
    current.scrollTop = scrollPositions.current.get(frame.current.id) ?? 0;
  }, [frame.current.id]);

  useLayoutEffect(() => {
    if (!track.current) return;
    if (frame.back) {
      const animation = track.current.animate(
        [{ transform: 'translate3d(-16px, 0, 0)', opacity: 0.85 },
          { transform: trackPosition(frame.current.offset), opacity: 1 }],
        { duration: 540, easing: EASING },
      );
      void animation.finished.then(() => setFrame({ current: frame.current }), () => {});
      return () => animation.cancel();
    }
    if (!frame.previous) return;

    // Both complete surfaces are neighbors on one clipped track. A single
    // transform moves the shared boundary, including the sticky headers.
    const outgoing = pages.current.get(frame.previous.id);
    const animation = track.current.animate(
      [
        { transform: trackPosition(frame.previous.offset) },
        { transform: trackPosition(frame.current.offset) },
      ],
      { duration: 460, easing: EASING, fill: 'both' },
    );
    let disposed = false;
    const finish = () => {
      if (disposed) return;
      // The track and incoming page keep their final positions when the
      // animation is removed, so cleanup cannot expose the outgoing edge.
      if (outgoing) outgoing.style.visibility = 'hidden';
      setFrame({ current: frame.current });
    };
    void animation.finished.then(finish, finish);
    return () => {
      disposed = true;
      animation.cancel();
    };
  }, [frame.current, frame.previous, frame.back]);

  function renderPage(page: Page, current: boolean) {
    return <div key={page.id} className="navigation-page" data-current={current}
      style={{ left: `${page.offset * 100}%` }}
      inert={!current} aria-hidden={!current || undefined}
      ref={element => {
        if (element) pages.current.set(page.id, element);
        else pages.current.delete(page.id);
      }}>
      {current ? (id === page.id ? children : committedPage.current.content) : page.content}
    </div>;
  }

  return <div className="navigation-viewport">
    <div className="navigation-track" ref={track} style={{ transform: trackPosition(frame.current.offset) }}>
      {frame.previous && renderPage(frame.previous, false)}
      {renderPage(frame.current, true)}
    </div>
  </div>;
}
