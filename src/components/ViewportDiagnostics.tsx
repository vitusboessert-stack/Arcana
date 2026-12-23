import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const build = import.meta.env.VITE_ARCANA_BUILD;
const statusKey = 'apple-mobile-web-app-status-bar-style';
const root = document.documentElement;
const test = root.hasAttribute('data-test-vh');
const px = (v?: number) => v == null ? 'n/a' : String(Math.round(v * 10) / 10);
const rect = (el: Element) => {
  const { x, y, width, height, bottom } = el.getBoundingClientRect();
  return `${px(x)},${px(y)}  ${px(width)}×${px(height)}  b=${px(bottom)}`;
};

// Compare the loaded entry points with a fresh copy of the same deployment.
// This cannot read the status bar metadata saved by iOS at installation.
async function checkAssets(signal: AbortSignal) {
  const url = new URL(import.meta.env.BASE_URL + 'index.html', location.origin);
  url.searchParams.set('viewport-check', String(Date.now()));
  const response = await fetch(url, { cache: 'no-store', signal });
  if (!response.ok) throw new Error();
  const template = document.createElement('template');
  template.innerHTML = await response.text();
  const entries = (parent: ParentNode) => Array.from(parent.querySelectorAll(
    'script[type="module"][src],link[rel="stylesheet"][href]'
  ), el => el.getAttribute('src') || el.getAttribute('href')).sort().join(',');
  const current = entries(document);
  const fresh = entries(template.content);
  if (!current || !fresh) throw new Error();
  const status = template.content.querySelector<HTMLMetaElement>(`meta[name="${statusKey}"]`)?.content;
  return `JS/CSS ${current === fresh ? 'match' : 'differ'} · live status ${status ?? 'unset'}`;
}

export function ViewportDiagnostics() {
  const line = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLDivElement>(null);
  const dynamic = useRef<HTMLDivElement>(null);
  const [text, setText] = useState('');
  const [assets, setAssets] = useState('Checking deployed HTML…');
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    const shell = document.querySelector('.game-shell')!;
    const dock = shell.querySelector(':scope > .pixel-dock')!;
    const viewport = window.visualViewport;
    const read = () => {
      const safe = getComputedStyle(probe.current!);
      const style = getComputedStyle(dock);
      const edge = line.current!.getBoundingClientRect().bottom;
      const apple = (navigator as Navigator & { standalone?: boolean }).standalone;
      const media = matchMedia('(display-mode: standalone)').matches;
      const status = document.querySelector<HTMLMetaElement>(`meta[name="${statusKey}"]`)?.content;
      setText([
        `Standalone ${!!(apple || media)} · Apple ${apple ?? 'n/a'} · CSS ${media}`,
        `screen.height ${screen.height} · innerHeight ${innerHeight}`,
        `visualViewport.height ${px(viewport?.height)} · offsetTop ${px(viewport?.offsetTop)}`,
        `html.clientHeight ${root.clientHeight} · start ${root.dataset.startHeight}`,
        `100vh ${px(probe.current!.getBoundingClientRect().height)} · 100dvh ${px(dynamic.current!.getBoundingClientRect().height)}`,
        `Safe top ${safe.paddingTop} · bottom ${safe.paddingBottom}`,
        'Rectangles: x,y  width×height  bottom (px)',
        `game-shell ${rect(shell)}`,
        `pixel-dock ${rect(dock)}`,
        `bottom ${style.bottom} · padding-bottom ${style.paddingBottom}`,
        `Red edge ${px(edge)} · screen − edge ${px(screen.height - edge)}`,
        `HTML status ${status ?? 'unset'} · SW ${navigator.serviceWorker?.controller ? 'yes' : 'no'}`,
      ].join('\n'));
    };
    read();
    const observer = new ResizeObserver(read);
    for (const el of [shell, dock, root, probe.current!, dynamic.current!]) observer.observe(el);
    const targets = viewport ? [window, viewport] : [window];
    for (const target of targets) {
      target.addEventListener('resize', read);
      target.addEventListener('scroll', read);
    }
    window.addEventListener('pageshow', read);
    const request = new AbortController();
    checkAssets(request.signal).then(setAssets).catch(() => setAssets('Live HTML unavailable'));
    return () => {
      request.abort();
      observer.disconnect();
      window.removeEventListener('pageshow', read);
      for (const target of targets) {
        target.removeEventListener('resize', read);
        target.removeEventListener('scroll', read);
      }
    };
  }, []);

  function reload() {
    try {
      if (!test) sessionStorage.setItem('arcana-test-100vh', 'once');
      location.reload();
    } catch { setAssets('Test requires session storage'); }
  }
  return createPortal(<>
    <div ref={line} aria-hidden style={{ position:'fixed', bottom:0, left:0, right:0,
      height:2, background:'#f00', pointerEvents:'none', zIndex:2147483647 }} />
    <div ref={probe} aria-hidden style={{ position:'fixed', visibility:'hidden', top:0, left:0,
      width:0, height:'100vh', boxSizing:'border-box', paddingTop:'env(safe-area-inset-top, 0px)',
      paddingBottom:'env(safe-area-inset-bottom, 0px)', pointerEvents:'none' }}>
      <div ref={dynamic} style={{ height:'100dvh' }}/>
    </div>
    <aside aria-label="Viewport diagnostics" style={{ position:'fixed', zIndex:9999,
      left:8, top:'max(8px, env(safe-area-inset-top))', maxWidth:'calc(100vw - 16px)',
      maxHeight:'75dvh', overflow:'auto', background:'#090910f5', color:'white',
      padding:'0 10px', font:'11px/1.5 monospace', borderRadius:8 }}>
      <button style={{ minHeight:44 }} onClick={()=>setCollapsed(!collapsed)}>
        {collapsed ? '+' : '−'} Viewport · {build} · {test ? '100vh test' : 'baseline'}
      </button>
      {!collapsed && <>
        <div style={{ whiteSpace:'pre-wrap' }}>{text}</div>
        <div>{assets}</div>
        <button style={{ minHeight:44, textDecoration:'underline' }} onClick={reload}>
          {test ? 'Reload baseline' : 'Test 100vh · reload once'}
        </button>
      </>}
    </aside>
  </>, document.body);
}
