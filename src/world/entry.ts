import refinedUrl from '../assets/world/rebuild/refined.webp';
import overviewUrl from '../assets/world/overview.webp';
import oceanUrl from '../assets/world/ocean.webp';
import overworldUrl from '../assets/world/rebuild/overworld.webp';

const entryAssets = { 'overview.webp': overviewUrl, 'ocean.webp': oceanUrl, 'rebuild/overworld.webp': overworldUrl, 'rebuild/refined.webp': refinedUrl };
const prepared = new Map<string, HTMLImageElement>();
let preparation: Promise<void> | undefined;
let loadedAtlas: typeof import('./WorldAtlas').default | undefined;
export const getLoadedWorldAtlas = () => loadedAtlas;
export const loadWorldAtlas = () => import('./WorldAtlas').then((module) => {
  loadedAtlas = module.default;
  return module;
});

export function getPreparedWorldTexture(file: string) {
  return prepared.get(file);
}

export function prepareWorldEntry() {
  preparation ??= Promise.all([
    loadWorldAtlas(),
    ...Object.entries(entryAssets).map(async ([file, url]) => {
      const image = new Image();
      image.src = url;
      await image.decode();
      prepared.set(file,image);
    }),
  ]).then(() => undefined).catch((error: unknown) => {
    preparation = undefined;
    throw error;
  });
  return preparation;
}

export function releaseWorldTextures() {
  prepared.clear();
  preparation = undefined;
}
