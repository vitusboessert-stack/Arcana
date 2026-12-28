export const icons = {
  Classic:'Klassisch', Dusk:'Abendrot', Night:'Nacht',
  Day:'Tag', Autumn:'Herbst', Winter:'Winter',
  Aurora:'Polarlicht', Rain:'Regen', Sunset:'Goldstunde',
};
export type IconName = keyof typeof icons;
export const iconNames = Object.keys(icons) as IconName[];
const key = 'arcana.appIcon';
const base = import.meta.env.BASE_URL;
export const iconUrl = (name:IconName) => base + (name==='Classic' ? 'pwa-512x512.png?v=classic-v2' : 'icons/'+name+'.png');
type Bridge = { postMessage(name:string):Promise<string> };
export const iconBridge = (window as Window & {webkit?:{messageHandlers?:{arcanaIcon?:Bridge}}}).webkit?.messageHandlers?.arcanaIcon;

function readIcon(): IconName {
  try {
    const name = localStorage.getItem(key) as IconName;
    if (iconNames.includes(name)) return name;
  } catch { /* Storage can be unavailable in private browsing. */ }
  return 'Classic';
}
export let activeIcon = readIcon();

export function displayIcon(name:IconName) {
  activeIcon = name;
  const classic = name==='Classic';
  for (const link of document.querySelectorAll<HTMLLinkElement>('link[rel="icon"],link[rel="apple-touch-icon"]')) {
    const touch = link.rel==='apple-touch-icon';
    link.type='image/png';
    link.sizes.value=touch && classic ? '180x180' : '192x192';
    link.href=base+(classic ? (touch?'apple-touch-icon':'pwa-192x192')+'.png?v=classic-v2' : 'icons/'+name+'-192.png');
  }
  const manifest = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
  if (manifest) manifest.href=base+(classic?'manifest':name)+'.webmanifest';
}

export async function applyIcon(name:IconName) {
  if (iconBridge) {
    const result=await iconBridge.postMessage(name);
    if (result!==name) throw new Error('Icon change declined');
  }
  try { localStorage.setItem(key,name); } catch (error) { if (!iconBridge) throw error; }
  displayIcon(name);
}
