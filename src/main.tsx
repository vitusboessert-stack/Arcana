import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// A worker update must never reload an open app and replay the welcome screen.
registerSW({ immediate: true, onNeedReload: () => {} });

const root = document.getElementById('root')!;

function BootHandoff() {
  useEffect(() => {
    const boot = document.getElementById('arcana-boot');
    if (!boot) return;

    const finish = () => {
      boot.remove();
      root.inert = false;
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }

    root.inert = true;
    const timer = window.setTimeout(() => {
      const fade = boot.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 260,
        easing: 'ease-out',
        fill: 'forwards',
      });
      void fade.finished.then(finish, finish);
    }, Math.max(0, 1450 - performance.now()));
    return () => {
      window.clearTimeout(timer);
      finish();
    };
  }, []);
  return null;
}

createRoot(root).render(<><App /><BootHandoff /></>);
