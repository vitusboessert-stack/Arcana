import { HOME_FURNITURE, HOME_TROPHIES, type EstatePlaceId, type EstateState, type HeroSave, type LifeDomain } from '../types/arcana';

export const ESTATE_IDS = ['living', 'library', 'garden', 'training', 'basement'] as const;
export const ESTATE_MAX_LEVEL = 10;
const PLACE_COST: Record<EstatePlaceId, number> = { living: 40, library: 45, garden: 35, training: 50, basement: 55 };

const furnishings = [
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

const STARTER_FURNITURE: Record<EstatePlaceId, string[]> = {
  living: ['estate-fireplace', 'estate-bed', 'estate-cottage-flowers', 'estate-cottage-trunk', 'estate-dining', 'estate-cottage-rug', 'estate-seat'],
  library: ['estate-shelf', 'estate-shelf-tall', 'estate-reading-candle', 'estate-globe', 'estate-study-table', 'estate-chair', 'estate-library-runner'],
  garden: ['estate-planter', 'estate-vegetable-bed', 'estate-flower-bed', 'estate-potting', 'estate-seed-chest', 'estate-greenhouse-lamp'],
  training: ['estate-yard-standard', 'estate-rack', 'estate-target', 'estate-straw', 'estate-gear-chest', 'estate-yard-brazier', 'estate-bench'],
  basement: ['estate-crystal', 'estate-sanctuary-standard', 'estate-candle', 'estate-offering-table', 'estate-second-crystal', 'estate-astral-lantern', 'estate-sanctuary-rug'],
};

export const emptyEstate = (): EstateState => ({ mastery: {}, layouts: {}, books: [], plants: {} });
const estateState = (save: HeroSave) => (save.home.estate ??= emptyEstate());
export const estateMastery = (save: HeroSave, place: EstatePlaceId) => save.home.estate?.mastery[place] ?? 0;
export const estateLevel = (save: HeroSave, place: EstatePlaceId) => save.home.rooms[place] || 0;
export const estateGrid = (level: number) => ({ columns: level >= 7 ? 8 : level >= 4 ? 7 : 6, rows: level >= 7 ? 8 : level >= 4 ? 7 : 6, capacity: 8 + level });
export const estateUpgrade = (save: HeroSave, place: EstatePlaceId) => {
  const level = estateLevel(save, place);
  return { level, cost: PLACE_COST[place] + level * 35, mastery: Math.max(0, level - 4) * (place === 'basement' ? 15 : 5) };
};
export const isEstatePlace = (place: string): place is EstatePlaceId => ESTATE_IDS.some((id) => id === place);

export function estateEffect(place: EstatePlaceId, level: number, de: boolean) {
  switch (place) {
    case 'living': return de ? `+${level} LP bei erfolgreichem Tageswechsel` : `+${level} HP recovered on clean days`;
    case 'library': return de ? `+${level * 2} EP für Lernaufgaben` : `+${level * 2} XP for learning tasks`;
    case 'garden': return de ? `+${level * 2} Gold für erledigte Habits` : `+${level * 2} Gold for completed habits`;
    case 'training': return de ? `+${level} Stärke · +${level * 2} Boss-Schaden` : `+${level} Strength · +${level * 2} boss damage`;
    case 'basement': return de ? `+${level * 10} % Fokus-EP` : `+${level * 10}% focus XP`;
  }
}

export function estateInventory(save: HeroSave, place: EstatePlaceId) {
  const items = ESTATE_FURNITURE.filter((item) => item.place === place).map((item) => ({
    ...item, owned: STARTER_FURNITURE[place].includes(item.id) || save.home.furniture.includes(item.id)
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

export function estateCozy(save: HeroSave, place: EstatePlaceId) {
  return estateLayout(save, place).reduce((score, item) => score + (item.id.startsWith('trophy:') ? 4 : 2), 0);
}

export type EstateEdit =
  | { kind: 'place'; place: EstatePlaceId; id: string; x: number; y: number }
  | { kind: 'rotate' | 'remove'; place: EstatePlaceId; id: string }
  | { kind: 'book'; title: string; author: string }
  | { kind: 'link'; id: string; habitId: string }
  | { kind: 'harvest'; id: string };

export function editEstate(save: HeroSave, edit: EstateEdit): boolean {
  if (edit.kind === 'book') {
    const title = edit.title.trim().slice(0, 100);
    const author = edit.author.trim().slice(0, 80);
    const normalized = (text: string) => text.trim().toLowerCase();
    if (!title || save.home.estate?.books.some((book) => normalized(book.title) === normalized(title) && normalized(book.author) === normalized(author))) return false;
    const state = estateState(save);
    state.books.push({ id: `book:${crypto.randomUUID()}`, title, author });
    addEstateMastery(save, 'library', 5);
    return true;
  }
  if (edit.kind === 'harvest') {
    const plant = save.home.estate?.plants[edit.id];
    if (!plant || plant.growth < 12 || !estateLayout(save, 'garden').some((item) => item.id === edit.id)) return false;
    plant.growth = 0;
    save.gold += 12 + estateLevel(save, 'garden') * 2;
    return true;
  }
  if (edit.kind === 'link') {
    if (!estateInventory(save, 'garden').some((item) => item.id === edit.id && item.owned && (item.sprite === 'plant' || item.sprite === 'vegetables'))) return false;
    if (edit.habitId && !save.habits.some((habit) => habit.id === edit.habitId && habit.kind === 'good')) return false;
    const plants = estateState(save).plants;
    plants[edit.id] = { habitId: edit.habitId, growth: plants[edit.id]?.growth ?? 0 };
    return true;
  }
  const layout = estateLayout(save, edit.place);
  const existing = layout.find((item) => item.id === edit.id);
  if (edit.kind === 'place') {
    const { columns, rows, capacity } = estateGrid(estateLevel(save, edit.place));
    if (!estateInventory(save, edit.place).some((item) => item.id === edit.id && item.owned)
      || !Number.isInteger(edit.x) || !Number.isInteger(edit.y) || edit.x < 0 || edit.x >= columns || edit.y < 0 || edit.y >= rows
      || layout.some((item) => item.id !== edit.id && item.x === edit.x && item.y === edit.y)
      || (!existing && layout.length >= capacity)) return false;
    estateState(save).layouts[edit.place] = [...layout.filter((item) => item.id !== edit.id), { id: edit.id, x: edit.x, y: edit.y, rotation: existing?.rotation ?? 0 }];
    return true;
  }
  if (!existing) return false;
  estateState(save).layouts[edit.place] = edit.kind === 'remove'
    ? layout.filter((item) => item.id !== edit.id)
    : layout.map((item) => item.id === edit.id ? { ...item, rotation: (item.rotation + 90) % 360 } : item);
  return true;
}

export function addEstateMastery(save: HeroSave, place: EstatePlaceId, amount: number) {
  const mastery = estateState(save).mastery;
  mastery[place] = (mastery[place] ?? 0) + amount;
}

const isRecovery = (title: string, domain: LifeDomain) => domain === 'Mindfulness'
  || /sleep|bedtime|recovery|rest day|schlaf|erholung|ruhepause|licht aus/i.test(title);

export function backfillEstateMastery(save: HeroSave) {
  for (const habit of save.habits) {
    if (habit.kind !== 'good' || !habit.doneDates.length) continue;
    const count = new Set(habit.doneDates.filter((date) => typeof date === 'string')).size;
    addEstateMastery(save, 'garden', count);
    if (habit.domain === 'Knowledge') addEstateMastery(save, 'library', count * 2);
    if (habit.domain === 'Strength') addEstateMastery(save, 'training', count * 2);
    if (isRecovery(habit.title, habit.domain ?? 'Discipline')) addEstateMastery(save, 'living', count * 2);
  }
  for (const task of save.todos) {
    if (task.done) recordEstateTask(save, task, task.domain ?? 'Discipline', false);
  }
  if (Number.isFinite(save.focus.totalMinutes) && save.focus.totalMinutes > 0) addEstateMastery(save, 'basement', Math.floor(save.focus.totalMinutes));
  for (const session of save.focus.history) {
    if (session?.domain === 'Knowledge' && Number.isFinite(session.minutes) && session.minutes > 0) {
      addEstateMastery(save, 'library', Math.max(1, Math.round(session.minutes / 5)));
    }
  }
}

export function recordEstateTask(save: HeroSave, task: { id: string; title: string }, domain: LifeDomain, habit: boolean) {
  if (domain === 'Knowledge') addEstateMastery(save, 'library', 2);
  if (domain === 'Strength') addEstateMastery(save, 'training', 2);
  if (isRecovery(task.title, domain)) addEstateMastery(save, 'living', 2);
  if (!habit) return;
  addEstateMastery(save, 'garden', 1);
  if (!save.home.estate?.plants || !Object.keys(save.home.estate.plants).length) return;
  const planted = new Set(estateLayout(save, 'garden').map((item) => item.id));
  for (const [id, plant] of Object.entries(save.home.estate.plants)) {
    if (planted.has(id) && plant.habitId === task.id) plant.growth = Math.min(12, plant.growth + 1);
  }
}

export function hydrateEstate(raw: EstateState | undefined): EstateState {
  const state = emptyEstate();
  if (!raw || typeof raw !== 'object') return state;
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
