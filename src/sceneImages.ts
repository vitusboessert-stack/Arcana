import camp from './assets/images/arcana_camp_dusk_1797179056761.webp';
import village from './assets/village.webp';
import portal from './assets/focus/portal.webp';
import library from './assets/focus/library.webp';

export const campImage = new Image();
campImage.fetchPriority = 'high';
campImage.decoding = 'async';
campImage.src = camp;
export const scenesReady = Promise.allSettled([campImage.decode()]);

// Warm one scene at a time after the opening animation, outside the launch path.

document.addEventListener('arcana:opened', async () => {
  for (const src of [portal, village, library]) {
    if (document.hidden || (navigator as Navigator & {connection?: {saveData?: boolean}}).connection?.saveData) break;
    const image = new Image();
    image.decoding = 'async';
    image.fetchPriority = 'low';
    image.src = src;
    // Release the decoded surface after warming the browser cache.
    await image.decode().catch(() => {});
  }
}, { once: true });
