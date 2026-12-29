import camp from './assets/images/arcana_camp_dusk_1797179056761.webp';
import village from './assets/village.webp';
import portal from './assets/focus/portal.webp';
import library from './assets/focus/library.webp';

// Keep only the main backgrounds warm, without mounting hidden animated views.
export const scenes = [camp, village, portal, library].map(src => {
  const image = new Image();
  image.src = src;
  return image;
});
export const campImage = scenes[0];
export const scenesReady = Promise.allSettled(scenes.map(image => image.decode()));
