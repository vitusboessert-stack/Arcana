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

keepPortrait();
followKeyboard();
void mount();

// Mobile browsers may defer :active until release. Reset as soon as scrolling takes over.
let pressedButton: HTMLButtonElement | null = null;
function releaseButton() {
  pressedButton?.removeAttribute('data-touch-pressed');
  pressedButton = null;
}
document.addEventListener('pointerup', releaseButton, true);
document.addEventListener('pointercancel', releaseButton, true);
window.addEventListener('blur', releaseButton);
document.addEventListener('pointerdown', event => {
  releaseButton();
  if (event.isPrimary && event.pointerType === 'touch' && event.target instanceof Element) {
    pressedButton = event.target.closest<HTMLButtonElement>('button:enabled');
    pressedButton?.setAttribute('data-touch-pressed', '');
  }
  document.documentElement.toggleAttribute('data-touch', event.pointerType !== 'mouse');
}, true);
document.addEventListener('keydown', () => document.documentElement.removeAttribute('data-touch'), true);
