import camp from './assets/images/arcana_camp_dusk_1797179056761.webp';
import village from './assets/village.webp';
import portal from './assets/focus/portal.webp';
import library from './assets/focus/library.webp';

export const campImage = new Image();
campImage.fetchPriority = 'high';
campImage.decoding = 'async';
campImage.src = camp;
// Both destinations must be drawable on the first switch.
const destinations = [portal, village].map(src => {
  const image = new Image();
  image.decoding = 'async';
  image.src = src;
  return image;
});
export const scenesReady = Promise.allSettled([campImage, ...destinations].map(image => image.decode()));

// Only the active focus session needs the library.
document.addEventListener('arcana:opened', () => {
  if (document.hidden || (navigator as Navigator & {connection?: {saveData?: boolean}}).connection?.saveData) return;
  const image = new Image();
  image.decoding = 'async';
  image.fetchPriority = 'low';
  image.src = library;
  void image.decode().catch(() => {});
}, { once: true });
