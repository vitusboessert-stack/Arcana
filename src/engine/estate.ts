import { HOME_FURNITURE, HOME_TROPHIES, type EstatePlaceId, type EstateState, type HeroSave } from '../types/arcana';

export const ESTATE_IDS = ['living', 'library', 'garden', 'training', 'basement'] as const;

const furnishings = [
  ['cottage-oak-bookcase', 'Oak bookcase', 'Eichenregal', 'living', 'shelf', 75, 0],
  ['cottage-brass-lantern', 'Brass floor lantern', 'Messinglaterne', 'living', 'lantern', 35, 0],
  ['cottage-hearth-armchair', 'Embroidered armchair', 'Bestickter Sessel', 'living', 'chair', 60, 0],
  ['cottage-memory-trophy', 'Mantel trophy', 'Kamintrophäe', 'living', 'trophy', 90, 0],
  ['cottage-antique-globe', 'Antique armillary', 'Antike Armillarsphäre', 'living', 'orb', 110, 0],
  ['estate-dining', 'Candlelit dining table', 'Esstisch mit Kerze', 'living', 'desk', 45, 0],
  ['estate-cottage-rug', 'Hearth rug', 'Kaminteppich', 'living', 'rug', 35, 0],
  ['estate-cottage-trunk', 'Bedside trunk', 'Betttruhe', 'living', 'chest', 40, 0],
  ['estate-cottage-flowers', 'Windowsill flowers', 'Fensterblumen', 'living', 'plant', 30, 0],
  ['estate-study-table', 'Study table', 'Lesetisch', 'library', 'desk', 45, 0],
  ['estate-library-runner', 'Burgundy runner', 'Bordeauxroter Läufer', 'library', 'rug', 35, 0],
  ['estate-shelf-tall', 'Archive shelves', 'Archivregale', 'library', 'shelf', 75, 4],
  ['estate-reading-candle', 'Reading lantern', 'Leselaterne', 'library', 'lantern', 35, 0],
  ['estate-vegetable-bed', 'Vegetable bed', 'Gemüsebeet', 'garden', 'vegetables', 40, 0],
  ['estate-flower-bed', 'Flower bed', 'Blumenbeet', 'garden', 'plant', 45, 0],
  ['estate-seed-chest', 'Seed crate', 'Saatgutkiste', 'garden', 'chest', 35, 0],
  ['estate-greenhouse-lamp', 'Greenhouse lantern', 'Gewächshauslaterne', 'garden', 'lantern', 35, 0],
  ['estate-gear-chest', 'Equipment crate', 'Ausrüstungskiste', 'training', 'chest', 45, 0],
  ['estate-yard-standard', 'Training standard', 'Trainingsstandarte', 'training', 'banner', 40, 0],
  ['estate-yard-brazier', 'Yard brazier', 'Feuerschale', 'training', 'lantern', 40, 0],
  ['estate-armor-stand', 'Armor stand', 'Rüstungsständer', 'training', 'rack', 55, 5],
  ['estate-sanctuary-rug', 'Meditation rug', 'Meditationsteppich', 'basement', 'rug', 40, 0],
  ['estate-offering-table', 'Offering table', 'Opfertisch', 'basement', 'desk', 45, 0],
  ['estate-second-crystal', 'Amethyst cluster', 'Amethystgruppe', 'basement', 'crystal', 60, 5],
  ['estate-sanctuary-standard', 'Astral standard', 'Astralstandarte', 'basement', 'banner', 45, 0],
  ['estate-astral-lantern', 'Altar lantern', 'Altarlaterne', 'basement', 'lantern', 40, 0],
  ['oak-hearth', 'Hearth', 'Kamin', 'living', 'fire', 45, 0],
  ['woven-rug', 'Woven rug', 'Webteppich', 'living', 'rug', 55, 0],
  ['estate-fireplace', 'Stone fireplace', 'Steinkamin', 'living', 'fire', 35, 0],
  ['estate-straw', 'Straw dummy', 'Strohpuppe', 'training', 'dummy', 35, 0],
  ['estate-bed', 'Oak bed', 'Eichenbett', 'living', 'bed', 40, 0],
  ['estate-chest', 'Travel chest', 'Reisetruhe', 'living', 'chest', 60, 5],
  ['estate-picture', 'Landscape painting', 'Landschaftsgemälde', 'living', 'painting', 70, 10],
  ['estate-seat', 'Hearth chair', 'Kaminstuhl', 'living', 'chair', 55, 0],
  ['scholar-desk', 'Scholar’s desk', 'Schreibtisch', 'library', 'desk', 60, 0],
  ['star-telescope', 'Brass astrolabe', 'Messingastrolabium', 'library', 'orb', 85, 0],
  ['estate-shelf', 'Bookcase', 'Bücherregal', 'library', 'shelf', 50, 0],
  ['estate-chair', 'Reading chair', 'Lesesessel', 'library', 'chair', 45, 0],
  ['estate-globe', 'Explorer’s globe', 'Entdeckerglobus', 'library', 'orb', 70, 10],
  ['moon-planter', 'Moonflower planter', 'Mondblume', 'garden', 'plant', 50, 0],
  ['estate-planter', 'Herb bed', 'Kräuterbeet', 'garden', 'plant', 40, 0],
  ['estate-rare-plant', 'Star orchid', 'Sternorchidee', 'garden', 'plant', 75, 12],
  ['estate-fountain', 'Stone fountain', 'Steinbrunnen', 'garden', 'fountain', 90, 8],
  ['estate-potting', 'Potting table', 'Pflanztisch', 'garden', 'desk', 55, 0],
  ['iron-dummy', 'Sparring automaton', 'Trainingsautomat', 'training', 'dummy', 65, 0],
  ['estate-target', 'Practice target', 'Zielscheibe', 'training', 'target', 40, 0],
  ['estate-rack', 'Weapon rack', 'Waffenständer', 'training', 'rack', 55, 0],
  ['estate-bench', 'Yard bench', 'Trainingsbank', 'training', 'chair', 50, 0],
  ['estate-banner', 'Discipline banner', 'Disziplinbanner', 'training', 'banner', 0, 15],
  ['barrel-rack', 'Oak reserve barrels', 'Eichenfässer', 'basement', 'chest', 50, 0],
  ['alchemy-cauldron', 'Alchemy cauldron', 'Alchemiekessel', 'basement', 'fountain', 65, 0],
  ['estate-crystal', 'Astral crystal', 'Astralkristall', 'basement', 'crystal', 70, 0],
  ['estate-rune', 'Rune altar', 'Runenaltar', 'basement', 'rune', 85, 30],
  ['estate-candle', 'Meditation candles', 'Meditationskerzen', 'basement', 'fire', 45, 0],
  ['estate-relic', 'Expedition relic', 'Expeditionsrelikt', 'basement', 'orb', 0, 0],
] as const;
export type EstateSprite = typeof furnishings[number][4] | 'book' | 'trophy';
type Furniture = { id: string; en: string; de: string; place: EstatePlaceId; sprite: EstateSprite; cost: number; mastery: number };
export const ESTATE_FURNITURE: Furniture[] = furnishings.map(([id, en, de, place, sprite, cost, mastery]) => ({ id, en, de, place, sprite, cost, mastery }));

export const COTTAGE_UPGRADES = ESTATE_FURNITURE.filter(({ id }) => id.startsWith('cottage-'));

export function purchaseCottageUpgrade(save: HeroSave, id: string) {
  const upgrade = COTTAGE_UPGRADES.find((item) => item.id === id);
  if (!upgrade || save.home.furniture.includes(id) || save.gold < upgrade.cost) return false;
  save.gold -= upgrade.cost;
  save.home.furniture.push(id);
  return true;
}

const STARTER_FURNITURE: Record<EstatePlaceId, string[]> = {
  living: ['estate-fireplace', 'estate-bed', 'estate-cottage-flowers', 'estate-cottage-trunk', 'estate-dining', 'estate-cottage-rug', 'estate-seat'],
  library: ['estate-shelf-tall', 'estate-reading-candle', 'estate-globe', 'estate-study-table', 'estate-chair', 'estate-library-runner'],
  garden: ['estate-planter', 'estate-vegetable-bed', 'estate-flower-bed', 'estate-potting', 'estate-seed-chest', 'estate-greenhouse-lamp'],
  training: ['estate-yard-standard', 'estate-rack', 'estate-target', 'estate-straw', 'estate-gear-chest', 'estate-yard-brazier', 'estate-bench'],
  basement: ['estate-crystal', 'estate-sanctuary-standard', 'estate-candle', 'estate-offering-table', 'estate-second-crystal', 'estate-astral-lantern', 'estate-sanctuary-rug'],
};

export const emptyEstate = (): EstateState => ({ mastery: {}, layouts: {}, books: [], plants: {} });
export const estateMastery = (save: HeroSave, place: EstatePlaceId) => save.home.estate?.mastery[place] ?? 0;
export const estateLevel = (save: HeroSave, place: EstatePlaceId) => save.home.rooms[place] || 0;
export const estateGrid = (level: number) => ({ columns: level >= 7 ? 8 : level >= 4 ? 7 : 6, rows: level >= 7 ? 8 : level >= 4 ? 7 : 6, capacity: 8 + level });
export function estateInventory(save: HeroSave, place: EstatePlaceId) {
  const items = ESTATE_FURNITURE.filter((item) => item.place === place).map((item) => ({
    ...item, owned: item.id === 'estate-shelf' || STARTER_FURNITURE[place].includes(item.id) || save.home.furniture.includes(item.id)
      || (item.id === 'estate-banner' && estateMastery(save, 'training') >= item.mastery),
  }));
  if (place === 'living') {
    for (const id of new Set(save.home.trophies)) {
      const trophy = HOME_TROPHIES[id];
      if (trophy) items.push({ id: `trophy:${id}`, en: trophy.name, de: trophy.nameDe ?? trophy.name, place, sprite: 'trophy', cost: 0, mastery: 0, owned: true });
    }
  }
  if (place === 'library') {
    for (const book of save.home.estate?.books ?? []) {
      items.push({ id: book.id, en: book.title, de: book.title, place, sprite: 'book', cost: 0, mastery: 0, owned: true });
    }
  }
  return items;
}

const ESTATE_MILESTONES = {
  living: { goals: [10, 25, 50], decorations: ['estate-picture', 'woven-rug', 'estate-chest'], label: ['Hero level', 'Heldenstufe'] },
  garden: { goals: [25, 100, 300], decorations: ['estate-rare-plant', 'estate-fountain', 'moon-planter'], label: ['Completed habits', 'Erfüllte Gewohnheiten'] },
  library: { goals: [60, 300, 1200], decorations: ['estate-shelf-tall', 'star-telescope', 'estate-shelf'], label: ['Focus minutes', 'Fokusminuten'] },
  training: { goals: [10, 40, 100], decorations: ['estate-banner', 'estate-armor-stand', 'iron-dummy'], label: ['Completed fitness habits', 'Erfüllte Fitness-Gewohnheiten'] },
  basement: { goals: [30, 100, 365], decorations: ['estate-rune', 'estate-relic', 'barrel-rack'], label: ['Clean days', 'Saubere Tage'] },
} as const;

export function estateFitnessChecks(save: HeroSave) {
  return save.home.estate?.fitnessHabitChecks ?? save.habits.reduce((total, habit) =>
    total + (habit.kind === 'good' && habit.domain === 'Strength' ? new Set(habit.doneDates).size : 0), 0);
}

export function estateProgress(save: HeroSave, place: EstatePlaceId) {
  const value = place === 'living' ? save.level
    : place === 'garden' ? save.habitChecks
    : place === 'library' ? save.focus.totalMinutes
    : place === 'training' ? estateFitnessChecks(save) : save.cleanDays;
  const { goals, decorations, label } = ESTATE_MILESTONES[place];
  const unlocked = decorations.filter((_, index) => value >= goals[index]);
  const next = goals.findIndex((goal) => value < goal);
  const reward = next < 0 ? undefined : ESTATE_FURNITURE.find(({ id }) => id === decorations[next]);
  return { value, label: label[save.language === 'de' ? 1 : 0], unlocked, nextGoal: goals[next], reward };
}

export function estateSceneLayout(save: HeroSave, place: EstatePlaceId) {
  const layout = estateLayout(save, place);
  const { columns, rows } = estateGrid(estateLevel(save, place));
  const cosmetics = ESTATE_FURNITURE.filter((item) => item.place === place && save.home.furniture.includes(item.id));
  const visible = new Set([...estateProgress(save, place).unlocked, ...cosmetics.map(({ id }) => id)]);
  for (const id of visible) {
    if (layout.some((item) => item.id === id)) continue;
    const edgeTiles = Array.from({ length: rows - 2 }, (_, index) => index + 1)
      .flatMap((y) => [{ x: 1, y }, { x: columns - 2, y }]);
    const available = ({ x, y }: { x: number; y: number }) => layout.every((item) => item.x !== x || item.y !== y);
    const tile = edgeTiles.find(available) ?? Array.from({ length: columns * rows }, (_, index) =>
      ({ x: index % columns, y: Math.floor(index / columns) })).find(available);
    if (tile) layout.push({ id, ...tile, rotation: 0 });
  }
  return layout;
}

export function estateLayout(save: HeroSave, place: EstatePlaceId) {
  const owned = new Set(estateInventory(save, place).filter((item) => item.owned).map((item) => item.id));
  const { columns, rows, capacity } = estateGrid(estateLevel(save, place));
  const legacyFurniture = HOME_FURNITURE.filter((item) => item.room === place && owned.has(item.id));
  const legacySprites = new Set(ESTATE_FURNITURE.filter(({ id }) =>
    legacyFurniture.some((item) => item.id === id),
  ).map(({ sprite }) => sprite));
  const starterItems = STARTER_FURNITURE[place].filter((id) =>
    id !== 'estate-shelf-tall' && !ESTATE_FURNITURE.some((item) => item.id === id && legacySprites.has(item.sprite)),
  );
  const initialItems = [...starterItems, ...legacyFurniture.map(({ id }) => id)];
  const center = Math.floor(columns / 2);
  const corners = [
    [1, 0], [columns - 2, 0], [0, 2], [columns - 1, 2],
    [1, rows - 2], [columns - 2, rows - 2], [center, rows - 2],
    [0, rows - 1], [columns - 1, rows - 1],
  ];
  if (place === 'garden') corners[6] = [columns - 2, 3];
  if (place === 'basement') corners[0] = [center, 0];
  const input = save.home.estate?.layouts[place] ?? initialItems.map((id, index) => {
    const [x, y] = corners[index] ?? [index % columns, 1];
    return { id, x, y, rotation: 0 };
  });
  const items = new Set<string>();
  const occupied = new Set<number>();
  return input.filter(({ id, x, y }) => {
    const cell = y * columns + x;
    if (!owned.has(id) || items.has(id) || occupied.has(cell) || x < 0 || x >= columns || y < 0 || y >= rows || items.size >= capacity) return false;
    items.add(id);
    occupied.add(cell);
    return true;
  });
}

export function hydrateEstate(raw: EstateState | undefined): EstateState {
  const state = emptyEstate();
  if (!raw || typeof raw !== 'object') return state;
  if (typeof raw.fitnessHabitChecks === 'number' && Number.isSafeInteger(raw.fitnessHabitChecks) && raw.fitnessHabitChecks >= 0) {
    state.fitnessHabitChecks = raw.fitnessHabitChecks;
  }
  for (const place of ESTATE_IDS) {
    const score = raw.mastery?.[place];
    if (typeof score === 'number' && Number.isFinite(score) && score >= 0) state.mastery[place] = Math.floor(score);
    const layout = raw.layouts?.[place];
    if (Array.isArray(layout)) state.layouts[place] = layout
      .filter((item) => item && typeof item.id === 'string' && Number.isInteger(item.x) && Number.isInteger(item.y))
      .map(({ id, x, y, rotation }) => ({ id, x, y, rotation: rotation === 90 || rotation === 180 || rotation === 270 ? rotation : 0 }));
  }
  const bookIds = new Set<string>();
  if (Array.isArray(raw.books)) state.books = raw.books.filter((book) => {
    if (!book || typeof book.id !== 'string' || !book.id.startsWith('book:') || typeof book.title !== 'string' || !book.title.trim() || typeof book.author !== 'string' || bookIds.has(book.id)) return false;
    bookIds.add(book.id);
    return true;
  }).map(({ id, title, author }) => ({ id, title: title.trim().slice(0, 100), author: author.trim().slice(0, 80) }));
  for (const [id, plant] of Object.entries(raw.plants ?? {})) {
    if (ESTATE_FURNITURE.some((item) => item.id === id && item.place === 'garden' && (item.sprite === 'plant' || item.sprite === 'vegetables'))
      && typeof plant?.habitId === 'string' && Number.isFinite(plant.growth)) {
      state.plants[id] = { habitId: plant.habitId, growth: Math.max(0, Math.min(12, Math.floor(plant.growth))) };
    }
  }
  return state;
}
