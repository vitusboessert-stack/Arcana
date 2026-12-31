import { ChevronRight } from 'lucide-react';
import { FilledIcon } from './FilledIcon';

type Props = {
  scene: 'camp' | 'focus';
  de: boolean;
  expanded: boolean;
  disabled?: boolean;
  onOpen: () => void;
  heading?: string;
  subtitle?: string;
};

export function SceneAction({scene, de, expanded, disabled, onOpen, heading, subtitle}: Props) {
  const camp = scene === 'camp';
  const title = camp ? (de ? 'Setze deine Reise fort' : 'Continue your journey')
    : (de ? 'Pack es an' : 'Get things done');
  const hint = camp ? (de ? 'Boss, Habits und To-Dos' : 'Boss, Habits & To-Dos')
    : (de ? 'Fokus-Sitzung planen' : 'Set up a focus session');
  return <button type="button" className="scene-action" aria-haspopup="dialog"
    aria-expanded={expanded} disabled={disabled} onClick={onOpen}>
    <FilledIcon name={camp ? 'blades' : 'timer'} size={23}/>
    <span><strong>{heading || title}</strong><small>{subtitle || hint}</small></span>
    <ChevronRight size={18} aria-hidden/>
  </button>;
}
