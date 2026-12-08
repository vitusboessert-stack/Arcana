const scenes = import.meta.glob<string>('../assets/scenes/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

export const sceneUrl = (name: string) => scenes[`../assets/scenes/${name}.webp`];
