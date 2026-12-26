import type { TimeOfDay } from '../types/arcana';
import { FilledIcon } from './FilledIcon';

const icons = { morning: 'sunrise', day: 'sun', evening: 'moon', any: 'clock' } as const;

export function TimeOfDayIcon({ slot }: { slot: TimeOfDay }) {
  return <FilledIcon name={icons[slot]} size={14} className="shrink-0 text-white" />;
}
