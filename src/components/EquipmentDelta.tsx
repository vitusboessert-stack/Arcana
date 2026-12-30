import { calcStats } from '../engine/game';
import type { GearItem, HeroSave, StatBlock } from '../types/arcana';

export function EquipmentDelta({ save, item }: { save: HeroSave; item: GearItem }) {
  const before = calcStats(save);
  const after = save.costumeMode
    ? before
    : calcStats({ ...save, equipped: { ...save.equipped, [item.slot]: item.id } });
  const changes = (Object.keys(before) as (keyof StatBlock)[]).filter((k) => before[k] !== after[k]);
  if (!changes.length)
    return <small>{save.language === 'de' ? 'Werte unverändert' : 'No stat changes'}</small>;
  return (
    <span className="grid gap-1">
      {changes.map((k) => {
        const delta = after[k] - before[k];
        return (
          <small key={k}>
            {k.toUpperCase()} {before[k]} → {after[k]}{' '}
            <b style={{ color: delta > 0 ? 'var(--accent-success)' : 'var(--accent-danger)' }}>
              {delta > 0 ? '+' : ''}
              {delta}
            </b>
          </small>
        );
      })}
    </span>
  );
}
