import { ArrowUpDown } from 'lucide-react';
import { FilledIcon } from './FilledIcon';
import './village.css';

export function VillageSwitch({ de, active, villageOpen, toggle, camp }: {
  de:boolean; active: boolean; villageOpen: boolean; toggle: () => void; camp: () => void;
}) {
  const label = villageOpen ? 'Camp' : de ? 'Dorf' : 'Village';
  return <div className="v-switch">
    <button className="section-trigger ui-touch flex w-full flex-col items-center justify-center gap-1 rounded-full py-1 text-secondary"
      type="button" aria-current={active ? "page" : undefined} aria-label={active ? label : 'Camp'} onClick={active ? toggle : camp}>
      <span className="dock-home"><FilledIcon name="camp" className="ui-dock-icon"/></span>
      <span aria-hidden="true" className="ui-dock-label">
        <ArrowUpDown className="v-switch-arrow" size={12} strokeWidth={2.5}/>
        {active ? label : "Camp"}
      </span>
    </button>
    {!active && <button type="button" className="v-switch-hit" aria-label={label} onClick={toggle} />}
  </div>;
}
