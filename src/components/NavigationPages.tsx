import { useLayoutEffect, useRef, useState, type ReactElement } from 'react';

const EASING = 'cubic-bezier(0.25, 0.8, 0.25, 1)';

interface Page {
  id: string;
  content: ReactElement;
}

interface NavigationFrame {
  current: Page;
  previous?: Page;
  back?: boolean;
}

export function NavigationPages({ id, children }: { id: string; children: ReactElement }) {
  const [frame, setFrame] = useState<NavigationFrame>(() => ({ current: { id, content: children } }));
  const committedPage = useRef(frame.current);
  const pages = useRef(new Map<string, HTMLDivElement>());
  const scrollPositions = useRef(new Map<string, number>());

  // A new request waits for the current slide to finish. Only the latest destination
  // is used, so rapid taps cannot restart an exit or resurrect a removed page.
  useLayoutEffect(() => {
    if (frame.current.id === id) {
      committedPage.current = { id, content: children };
    } else if (!frame.previous) {
      const currentScroller = pages.current.get(frame.current.id);
      if (currentScroller) scrollPositions.current.set(frame.current.id, currentScroller.scrollTop);
      const current = { id, content: children };
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !currentScroller?.animate) {
        setFrame({ current });
      } else {
        setFrame({ current, previous: committedPage.current, back: id === '' });
      }
    }
  }, [children, frame.current.id, frame.previous, id]);

  useLayoutEffect(() => {
    const current = pages.current.get(frame.current.id);
    if (!current) return;
    current.scrollTop = scrollPositions.current.get(frame.current.id) ?? 0;
  }, [frame.current.id]);

  useLayoutEffect(() => {
    if (!frame.previous) return;

    const moving = frame.back ? pages.current.get(frame.previous.id) : pages.current.get(frame.current.id);
    if (!moving) {
      setFrame({ current: frame.current });
      return;
    }
    const animation = moving.animate(
      frame.back
        ? [{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(100%,0,0)' }]
        : [{ transform: 'translate3d(100%,0,0)' }, { transform: 'translate3d(0,0,0)' }],
      { duration: frame.back ? 380 : 420, easing: EASING, fill: 'both' },
    );
    let disposed = false;
    const finish = () => {
      if (disposed) return;
      if (frame.back) moving.style.visibility = 'hidden';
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
      data-front={frame.previous ? current !== Boolean(frame.back) : true}
      inert={!current} aria-hidden={!current || undefined}
      ref={element => {
        if (element) pages.current.set(page.id, element);
        else pages.current.delete(page.id);
      }}>
      {current ? (id === page.id ? children : committedPage.current.content) : page.content}
    </div>;
  }

  return <div className="navigation-viewport">
    {frame.previous && renderPage(frame.previous, false)}
    {renderPage(frame.current, true)}
  </div>;
}
