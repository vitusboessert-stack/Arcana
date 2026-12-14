import type { BossArtKind } from '../types/arcana';

const portraits = import.meta.glob<string>('../assets/bosses/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
});

const portraitByName: Readonly<Record<string, string>> = {
  'the mirror archivist': 'mirror-archivist',
  'kragor the ironbound': 'kragor',
  'malakor the plague-crowned': 'malakor',
  'ignis, the hollow wyrm': 'ignis',
  'the hollow wyrm': 'ignis',
  'vexis of the abyssal reef': 'vexis',
  'the abyssal leviathan': 'vexis',
  'aurelius, ashen timekeeper': 'aurelius',
  'the ashen timekeeper': 'aurelius',
  'mordrin the skullcaller': 'mordrin',
  'nyx, the shadowblade': 'nyx',
  'vulkan, ironward colossus': 'vulkan',
  'the ironward colossus': 'vulkan',
  'malvus, eclipse harbinger': 'malvus',
  'the eclipse harbinger': 'malvus',
  'cinder marshal': 'cinder',
  'emberglass behemoth': 'emberglass',
  'sovereign in ash': 'sovereign',
  'the hollow ferryman': 'ferryman',
  'astra, the tide eater': 'astra',
  'the nameless flag': 'nameless',
  'the coral watch': 'coral',
  'nacre, mother of reefs': 'nacre',
  'orven the gravedigger': 'orven',
  'the silent cantor': 'cantor',
  'vesper the oathkeeper': 'vesper',
  'the brass tollkeeper': 'tollkeeper',
  'the sand chronicler': 'chronicler',
  'aru, the sun sphinx': 'aru',
  'the lichen guard': 'lichen',
  'the thorn weaver': 'thorn',
  'elda of the first root': 'elda',
  'the glass courier': 'courier',
  'the duskwork': 'duskwork',
  'caelum, last meridian': 'caelum',
  'the obsidian archivist': 'obsidian',
  'the nightshade sovereign': 'nightshade',
  'the iron leviathan': 'ironleviathan',
  'the chrono warden': 'chronowarden',
  'the eclipse hydra': 'eclipsehydra',
};

const portraitByKind: Record<BossArtKind, string> = {
  wyrm: 'ignis',
  cyclops: 'kragor',
  plaguelich: 'malakor',
  golem: 'obsidian',
  hydra: 'nightshade',
  lich: 'aurelius',
  warlock: 'mordrin',
  kraken: 'vexis',
  shadowblade: 'nyx',
  titan: 'vulkan',
  reaper: 'malvus',
  'reef-serpent': 'nacre',
  'bell-knight': 'vesper',
  'sun-sphinx': 'aru',
  'root-colossus': 'elda',
  'astral-manta': 'caelum',
};

export function getBossPortrait(name?: string, kind?: BossArtKind) {
  const nameKey = name?.trim().toLowerCase();
  const key = (nameKey && portraitByName[nameKey]) || (kind && portraitByKind[kind]);
  return key ? portraits[`../assets/bosses/${key}.webp`] : undefined;
}
