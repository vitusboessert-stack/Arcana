import { useState } from 'react';
import { AVATAR_BACKDROPS, COSMETICS, ITEMS, LEGACY_BACKDROP_COUNT, type HeroSave } from '../types/arcana';
import { SHOP_DECORATIONS } from '../engine/cosmetics';
import { sceneUrl } from './sceneArt';
import { GearIcon } from './PixelSprite';
import { RewardValue } from './RewardIcons';

type Category = 'outfit' | 'avatar' | 'estate';

export function CosmeticCollection({ save, inventory = false, onSelect }: {
  save: HeroSave; inventory?: boolean; onSelect: (id: string, purchase: boolean) => void;
}) {
  const [category, setCategory] = useState<Category>('outfit');
  const de = save.language === 'de';
  const categories: [Category, string][] = [
    ['outfit', 'Outfits'], ['avatar', 'Avatar'], ['estate', de ? 'Dekoration' : 'Decorations'],
  ];
  const entries = category === 'outfit' ? ITEMS.filter((item) => item.cost > 0 || save.owned.includes(item.id)).map((item) => ({
    id: item.id, name: item.name, cost: item.cost, owned: save.owned.includes(item.id),
    active: (save.costumeMode ? save.costume : save.equipped)[item.slot] === item.id,
    art: <GearIcon sprite={item.sprite} className="cosmetic-item-icon" />,
  })) : category === 'avatar' ? [...COSMETICS.map((item) => ({
    id: item.id, name: item.name, cost: item.cost, owned: save.ownedCosmetics.includes(item.id),
    active: save.activeCosmetics[item.type] === item.id, art: <span aria-hidden="true">{item.icon}</span>,
  })), ...AVATAR_BACKDROPS.map((item, index) => ({
    id: item.id, name: de ? item.nameDe : item.name, cost: item.cost,
    owned: item.cost === 0 || Boolean(save.ownedBackdrops?.includes(item.id)),
    active: save.avatar.bg === index + LEGACY_BACKDROP_COUNT,
    art: <img src={sceneUrl(item.scene)} alt="" className="cosmetic-backdrop" />,
  }))] : SHOP_DECORATIONS.map((item) => ({
    id: item.id, name: de ? item.de : item.en, cost: item.cost, owned: save.home.furniture.includes(item.id),
    active: false, art: <span aria-hidden="true">❖</span>,
  }));
  const items = inventory ? entries.filter((entry) => entry.owned) : entries;
  return <section className="cosmetic-collection">
    <div className="journey-actions">
      {categories.map(([id, label]) => <button key={id} type="button" aria-pressed={category === id}
        onClick={() => setCategory(id)}>{label}</button>)}
    </div>
    {!items.length && <p className="journey-muted">{de ? 'Hier ist noch nichts gesammelt.' : 'Nothing collected here yet.'}</p>}
    <div className="cosmetic-grid">
      {items.map((item) => <div className="cosmetic-item" key={item.id}>
        <div className="cosmetic-item-art">{item.art}</div>
        <strong>{item.name}</strong>
        {category === 'estate' && item.owned ? <small>{de ? 'Im Anwesen' : 'At the estate'}</small> :
          <button type="button" disabled={!item.owned && save.gold < item.cost} aria-pressed={item.owned ? item.active : undefined}
            onClick={() => onSelect(item.id, !item.owned)}>
            {item.owned ? (item.active ? (de ? 'Ablegen' : 'Remove') : (de ? 'Anlegen' : 'Wear')) :
              <RewardValue kind="gold" value={item.cost} />}
          </button>}
      </div>)}
    </div>
  </section>;
}
