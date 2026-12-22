import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// A worker update must never reload an open app and replay the welcome screen.
registerSW({ immediate: true, onNeedReload: () => {} });

const root = document.getElementById('root')!;

createRoot(root).render(<App />);
