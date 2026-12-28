import { activeIcon, displayIcon } from './appIcons';
import {installInteractions} from './interactions';
import { followKeyboard } from './keyboard';
import { keepPortrait } from './portrait';
import { useLayoutEffect } from "react";
import { showOpening } from "./opening";
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// A worker update must never reload an open app and replay the welcome screen.
if (import.meta.env.MODE !== 'ios') registerSW({ immediate: true, onNeedReload: () => {} });

const root = document.getElementById('root')!;

function Launch() {
  useLayoutEffect(showOpening, []);
  return <App />;
}

async function mount() {
  const styles = document.querySelectorAll<HTMLLinkElement>('link[data-app-style]');
  await Promise.all(Array.from(styles, link => {
    if (link.sheet || document.readyState === "complete") return;
    return new Promise<void>(resolve => {
      link.addEventListener('load', () => resolve(), { once: true });
      window.addEventListener('load', () => resolve(), { once: true });
    });
  }));
  styles.forEach(link => { link.media = "all"; });
  createRoot(root).render(<Launch />);
}

if (activeIcon !== "Classic") displayIcon(activeIcon);
keepPortrait();
followKeyboard();
void mount();

installInteractions();
