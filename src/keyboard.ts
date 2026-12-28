// iOS may already have panned to the caret. Only compensate for the remaining
// overlap, without changing the sheet height or the user's viewport scale.
export function followKeyboard() {
  const viewport = window.visualViewport;
  if (!viewport) return;
  let frame=0, offset=0;
  let panel:HTMLElement|null=null;
  let previous='';
  function update(){
    const field=document.activeElement;
    const editing=field instanceof HTMLElement && field.matches(
      'input:not([type=checkbox],[type=radio],[type=range],[type=file]),textarea,[contenteditable=true]'
    );
    const keyboard=editing && viewport!.scale===1 && viewport!.height<innerHeight-80;
    const next=keyboard?field.closest<HTMLElement>('dialog,.arcana-modal'):null;
    if(next!==panel){
      if(panel){
        panel.style.translate=previous;
        panel.style.removeProperty('--writing-space');
      }
      panel=next;
      previous=panel?.style.translate??'';
      offset=0;
    }
    if(!keyboard)return;
    const top=viewport!.offsetTop+12;
    const bottom=viewport!.offsetTop+viewport!.height-16;
    const rect=field.getBoundingClientRect();
    if(!panel){
      if(rect.top<top||rect.bottom>bottom)field.scrollIntoView({block:'nearest',behavior:'instant'});
      return;
    }
    // A full-page journal needs a scrollable writing area above the keyboard.
    if(panel.matches('.journal-editor')){
      panel.style.setProperty('--writing-space',Math.max(96,bottom-(rect.top-offset))+'px');
    }
    const bounds=field.getBoundingClientRect();
    const shift=Math.max(top-bounds.top+offset,Math.min(0,bottom-bounds.bottom+offset));
    if(Math.abs(shift-offset)>.5){
      offset=shift;
      panel.style.translate=offset?`0 ${offset}px`:previous;
    }
  }
  const schedule=()=>{
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(update);
  };
  document.addEventListener('focusin',schedule);
  document.addEventListener('focusout',schedule);
  document.addEventListener('input',schedule);
  viewport.addEventListener('resize',schedule);
  viewport.addEventListener('scroll',schedule);
  window.addEventListener('resize',schedule);
}
