import { useEffect } from 'react';
import { playUiFeedback } from '../engine/sound';

const backLabel=/^(close|back|cancel|farewell|dismiss|schließen|zurück|abbrechen|verabschieden)(\b|\s|$)/i;

export function useInteractionSound(enabled: boolean) {
  useEffect(()=>{
    if (!enabled) return;
    function click(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const button=event.target.closest('button:not(:disabled), summary, a[href], [role="button"]');
      if (!button || button.matches('[aria-disabled="true"]') || button.closest('[data-ui-sound="off"], header, .task-header-actions, [role="tab"], [role="tablist"]')) return;
      const label=button.getAttribute('aria-label') ?? button.textContent?.trim() ?? '';
      const kind=button.closest('nav') ? 'tab'
        : backLabel.test(label) || button.matches('summary') && button.closest('details')?.open ? 'back' : 'select';
      playUiFeedback(kind,true);
    }
    function change(event: Event) {
      const field=event.target;
      if (field instanceof Element && field.closest('[data-ui-sound="off"]')) return;
      if (field instanceof HTMLSelectElement || field instanceof HTMLInputElement && ['checkbox','radio'].includes(field.type)) {
        playUiFeedback('select',true);
      }
    }
    function close(event: Event) {
      if (event.target instanceof Element && event.target.closest('[data-ui-close-sound="off"], [data-ui-sound="off"]')) return;
      playUiFeedback('back', true);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      const dialogs = document.querySelectorAll('dialog[open], [role="dialog"]');
      const dialog = dialogs[dialogs.length - 1];
      if (dialog && !dialog.closest('[data-ui-close-sound="off"], [data-ui-sound="off"]')) playUiFeedback('back', true);
    }
    document.addEventListener('click',click,true);
    document.addEventListener('change',change,true);
    document.addEventListener('close',close,true);
    document.addEventListener('keydown',escape,true);
    return ()=>{
      document.removeEventListener('click',click,true);
      document.removeEventListener('change',change,true);
      document.removeEventListener('close',close,true);
      document.removeEventListener('keydown',escape,true);
    };
  },[enabled]);
}
