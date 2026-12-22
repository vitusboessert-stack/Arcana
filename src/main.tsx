import { useLayoutEffect } from "react";
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// A worker update must never reload an open app and replay the welcome screen.
registerSW({ immediate: true, onNeedReload: () => {} });

const root = document.getElementById('root')!;

function Launch() {
  useLayoutEffect(() => {
    const logo = document.getElementById('arcana-boot');
    if (!logo) return;
    if (root.querySelector('.journey-start')) { logo.remove(); return; }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      logo.remove();
      return;
    }

    // Count loading time toward the hold. Never wait for an animation event.
    const delay = Math.max(0, 1050 - performance.now());
    const fade = window.setTimeout(() => { logo.style.opacity = '0'; }, delay);
    const remove = window.setTimeout(() => logo.remove(), delay + 340);
    return () => {
      clearTimeout(fade);
      clearTimeout(remove);
      logo.remove();
    };
  }, []);
  return <App />;
}

createRoot(root).render(<Launch />);
