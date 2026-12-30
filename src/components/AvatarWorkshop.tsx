import {useView} from './viewMemory';
import { useState } from 'react';
import { avatarLandscape } from '../sprites/paintedBackdrops';
import { Undo2, Dices, Glasses, Scissors, Shirt, User } from 'lucide-react';
import {
  AVATAR_OPTIONS,
  avatarHairAvailable,
  isAvatarBackdropAvailable,
  PALETTES,
  type AvatarConfig,
  type ClassName,
  type EquipSlot,
} from '../types/arcana';
import { AvatarAttributeIcon, HeroAvatar } from './PixelSprite';

interface AvatarWorkshopProps {
  avatar: AvatarConfig;
  className: ClassName;
  equipped?: Partial<Record<EquipSlot, string>>;
  costume?: Partial<Record<EquipSlot, string>>;
  costumeMode?: boolean;
  activeCosmetics?: Partial<Record<'Frame' | 'Badge', string>>;
  onChange: (next: AvatarConfig) => void;
  merlinSection?: React.ReactNode;
}

type CategoryId = 'skin' | 'body' | 'hair' | 'extras';

interface SubAttrDef {
  key: keyof AvatarConfig;
  label: string;
  isSwatch?: boolean;
}

const CATEGORIES: {
  id: CategoryId;
  label: string;
  icon: typeof User;
  attrs: SubAttrDef[];
}[] = [
  {
    id: 'skin',
    label: 'Skin',
    icon: User,
    attrs: [
      { key: 'skin', label: 'Color', isSwatch: true },
      { key: 'eyes', label: 'Eyes' },
      { key: 'eyeColor', label: 'Eye Color', isSwatch: true },
    ],
  },
  {
    id: 'body',
    label: 'Body',
    icon: Shirt,
    attrs: [
      { key: 'top', label: 'Shirt / Suit' },
      { key: 'pants', label: 'Pants' },
    ],
  },
  {
    id: 'hair',
    label: 'Hair',
    icon: Scissors,
    attrs: [
      { key: 'hair', label: 'Style' },
      { key: 'hairColor', label: 'Color', isSwatch: true },
      { key: 'beard', label: 'Beard' },
    ],
  },
  {
    id: 'extras',
    label: 'Extras',
    icon: Glasses,
    attrs: [
      { key: 'glasses', label: 'Eyewear' },
      { key: 'accessory', label: 'Accessory' },
      { key: 'bg', label: 'Backdrop' },
    ],
  },
];

function getSwatchColor(key: keyof AvatarConfig, idx: number): string {
  if (key === 'skin') return PALETTES.skin[idx % PALETTES.skin.length];
  if (key === 'hairColor') return PALETTES.hair[idx % PALETTES.hair.length];
  if (key === 'eyeColor') return PALETTES.eye[idx % PALETTES.eye.length];
  return '#666';
}

export function AvatarWorkshop({
  avatar,
  className,
  equipped,
  costume,
  costumeMode,
  activeCosmetics,
  onChange,
  merlinSection,
}: AvatarWorkshopProps) {
  const [activeCategory, setActiveCategory] = useView<CategoryId>('avatar.category','skin');
  const [subAttrIndex, setSubAttrIndex] = useView<Record<CategoryId, number>>('avatar.sub',{
    skin: 0,
    body: 0,
    hair: 0,
    extras: 0,
  });

  const currentCat = CATEGORIES.find((c) => c.id === activeCategory) || CATEGORIES[0];
  const currentSub = currentCat.attrs[subAttrIndex[activeCategory] % currentCat.attrs.length];
  const activeKey = currentSub.key;
  const options = AVATAR_OPTIONS[activeKey];
  const currentVal = avatar[activeKey] ?? 0;

  const [history, setHistory] = useState<AvatarConfig[]>([]);
  const apply = (next: AvatarConfig) => {
    setHistory((items) => [...items, avatar]);
    onChange(next);
  };
  const undo = () => {
    if (!history.length) return;
    onChange(history[history.length - 1]);
    setHistory(history.slice(0, -1));
  };

  const handleRandomize = () => {
    const next: AvatarConfig = { ...avatar };
    (Object.keys(AVATAR_OPTIONS) as (keyof AvatarConfig)[]).forEach((k) => {
      const choices = AVATAR_OPTIONS[k]
        .map((_, index) => index)
        .filter(
          (index) =>
            (k !== 'bg' || isAvatarBackdropAvailable(index)) && (k !== 'hair' || avatarHairAvailable(index)),
        );
      next[k] = choices[Math.floor(Math.random() * choices.length)] ?? 0;
    });
    apply(next);
  };

  return (
    <div className="hero-workshop">
      <div className="editor-scene">
        <img src={avatarLandscape(avatar.bg)} alt="" />
        <HeroAvatar
          avatar={avatar}
          className={className}
          equipped={equipped}
          costume={costume}
          costumeMode={costumeMode}
          activeCosmetics={activeCosmetics}
          showGear={false}
          fullBody
          grounded
          includeBackground={false}
          classNameWrapper="stage-avatar"
        />
        <div className="editor-actions">
          <button type="button" aria-label="Undo last change" disabled={!history.length} onClick={undo}>
            <Undo2 size={20} />
          </button>
          <button type="button" aria-label="Randomize avatar" onClick={handleRandomize}>
            <Dices size={20} />
          </button>
        </div>
      </div>
      {merlinSection}
      <div className="editor-options">
        {/* Bottom 4 Main Attribute Category Tabs (Skin, Body, Hair, Extras) */}
        <div className="grid grid-cols-4 bg-[#202024]">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                aria-pressed={isActive}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`relative flex min-h-[58px] flex-col items-center justify-center gap-1 px-2 py-2 text-[11px] font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#353539] text-[var(--accent-light,#bfa4e3)]'
                    : 'text-[#cccccf]/70 hover:bg-[#353539] hover:text-white'
                }`}
              >
                {isActive && <span className="absolute bottom-0 h-0.5 w-8 bg-[var(--arcana-lavender)]" aria-hidden="true" />}
                <Icon className="h-4.5 w-4.5" strokeWidth={1.9} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
        {/* Sub-Attribute Tabs (e.g., COLOR / EYES / EYE COLOR) */}
        <div className="flex items-center justify-center gap-6 border-b border-white/10 px-4 pt-2 sm:pt-3">
          {currentCat.attrs.map((attr, idx) => {
            const isSubActive = subAttrIndex[activeCategory] % currentCat.attrs.length === idx;
            return (
              <button
                key={attr.key}
                type="button"
                onClick={() =>
                  setSubAttrIndex((prev) => ({
                    ...prev,
                    [activeCategory]: idx,
                  }))
                }
                className={`border-b-2 pb-2 text-[11px] font-bold tracking-wider uppercase transition-colors ${
                  isSubActive
                    ? 'border-[var(--arcana-lavender)] text-[var(--accent-light,#bfa4e3)]'
                    : 'border-transparent text-[#d0d0d4]/65 hover:text-white'
                }`}
              >
                {attr.label}
              </button>
            );
          })}
        </div>

        {/* Horizontal Scrollable Options Strip */}
        <div className="bg-[#29292d] px-3 py-2 sm:py-4">
          <div key={activeKey} className="arcana-scroll flex items-center gap-3 overflow-x-auto px-1 pb-1">
            {options.map((label, idx) => {
              if (activeKey === 'hair' && !avatarHairAvailable(idx)) return null;
              if (activeKey === 'bg' && !isAvatarBackdropAvailable(idx)) return null;
              const active = currentVal === idx;
              if (currentSub.isSwatch) {
                return (
                  <button
                    key={label}
                    type="button"
                    title={label}
                    aria-label={`${currentSub.label}: ${label}`}
                    onClick={() => apply({ ...avatar, [activeKey]: idx })}
                    className={`relative h-12 w-12 shrink-0 rounded-full p-1 transition-transform ${
                      active
                        ? 'scale-105 bg-white ring-2 ring-[var(--arcana-lavender)]'
                        : 'bg-white/25 hover:scale-105 hover:bg-white/50'
                    }`}
                  >
                    <span
                      className="block h-full w-full rounded-full border border-black/25"
                      style={{ backgroundColor: getSwatchColor(activeKey, idx) }}
                    />
                  </button>
                );
              }

              return (
                <button
                  key={label}
                  type="button"
                  title={label}
                  onClick={() => apply({ ...avatar, [activeKey]: idx })}
                  className={`flex w-16 shrink-0 flex-col items-center gap-1 rounded-2xl p-2 transition-all ${
                    active ? 'bg-[#343438] ring-2 ring-[var(--arcana-lavender)]' : 'bg-[#36363a]/90 hover:bg-[#48484c]'
                  }`}
                >
                  <div className="h-11 w-11 overflow-hidden rounded-xl bg-[#202024] p-1">
                    <AvatarAttributeIcon attrKey={activeKey} value={idx} avatar={avatar} />
                  </div>
                  <span className="w-full truncate text-center text-[10px] font-semibold text-[#fafafa]">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
