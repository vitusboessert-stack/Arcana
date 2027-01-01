import camp from './assets/images/arcana_camp_dusk_1797179056761.webp';
import village from './assets/village.webp';
import portal from './assets/focus/portal.webp';
import library from './assets/focus/library.webp';

export const campImage = new Image();
campImage.src = camp;
export const scenesReady = Promise.allSettled([campImage.decode()]);

// Warm one scene at a time after the opening animation, outside the launch path.
const warmImages: HTMLImageElement[] = [];
document.addEventListener('arcana:opened', async () => {
  for (const src of [portal, village, library]) {
    const image = new Image();
    image.fetchPriority = 'low';
    image.src = src;
    warmImages.push(image);
    await image.decode().catch(() => {});
  }
}, { once: true });
