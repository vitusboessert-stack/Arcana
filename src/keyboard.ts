// iOS pans the visual viewport while the layout viewport keeps its original height.
export function followKeyboard() {
  const viewport = window.visualViewport;
  if (!viewport) return;
  let panel: HTMLElement | null = null;
  let frame = 0;
  let task: HTMLElement | null = null;
  let lift = 0;
  function update() {
    const field = document.activeElement;
    const editing = field instanceof HTMLElement && field.matches(
      'input:not([type=checkbox],[type=radio],[type=range],[type=file]),textarea,[contenteditable=true]'
    );
    const keyboard = editing && viewport!.scale === 1 && viewport!.height < innerHeight - 80;
    // Keep the sheet full size. Safari may already have panned to the field.
    const sheet = editing ? field.closest<HTMLElement>('.task-create-sheet') : null;
    if (task && task !== sheet) {
      task.style.removeProperty('translate');
      task = null;
      lift = 0;
    }
    const next = keyboard && !sheet ? field.closest<HTMLElement>('dialog:not(.slow-sheet,.journal-editor),.arcana-modal') : null;
    if (panel !== next) {
      panel?.removeAttribute('data-field-visible');
      panel?.style.removeProperty('--keyboard-bottom');
      panel?.style.removeProperty('--visible-height');
      panel = next;
    }
    if (sheet && editing) {
      task = sheet;
      const rect = field.getBoundingClientRect();
      const bottom = viewport!.offsetTop + viewport!.height - 16;
      const shift = keyboard ? Math.min(0, bottom - (rect.bottom - lift)) : 0;
      lift = shift;
      sheet.style.translate = shift ? `0 ${shift}px` : '';
      return;
    }
    if (!editing || viewport!.scale !== 1 || field.closest('.slow-sheet,.journal-editor,.journal-book')) return;
    if (panel) {
      panel.dataset.fieldVisible = '';
      panel.style.setProperty('--keyboard-bottom', Math.max(0,innerHeight-viewport!.height-viewport!.offsetTop)+'px');
      panel.style.setProperty('--visible-height', Math.max(0,viewport!.height-16)+'px');
    }
    const top = viewport!.offsetTop + 12;
    const bottom = top + viewport!.height - 24;
    const rect = field.getBoundingClientRect();
    if (rect.top < top || rect.bottom > bottom || panel) {
      field.scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'});
      for (let el = field.parentElement; el; el = el.parentElement) {
        if (el.scrollHeight <= el.clientHeight || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
        const r = field.getBoundingClientRect();
        const bounds = el.getBoundingClientRect();
        const lo = Math.max(top, bounds.top + 8);
        const hi = Math.min(bottom, bounds.bottom - 8);
        if (r.top < lo) el.scrollTop += r.top-lo;
        else if (r.bottom > hi) el.scrollTop += Math.min(r.bottom-hi, r.top-lo);
      }
    }
  }
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  };
  document.addEventListener('focusin', schedule);
  document.addEventListener('focusout', schedule);
  document.addEventListener('input', schedule);
  viewport.addEventListener('resize', schedule);
  viewport.addEventListener('scroll', schedule);
  window.addEventListener('resize', schedule);
}
