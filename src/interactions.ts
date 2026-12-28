// A pan must cancel the pressed state even when WebKit keeps :active until touchend.
export function installInteractions() {
  // Safari can ignore viewport scale limits. Leave single-finger scrolling native.
  const capture = {capture:true, passive:false};
  const preventZoom = (event:Event) => {
    if(event.cancelable) event.preventDefault();
  };
  document.addEventListener('gesturestart', preventZoom, capture);
  document.addEventListener('gesturechange', preventZoom, capture);
  document.addEventListener('touchstart', event => {
    if(event.touches.length > 1) {
      cancel();
      preventZoom(event);
    }
  }, capture);

  let pressed:HTMLElement|null=null;
  let x=0,y=0;
  let last:{button:Element; at:number}|undefined;
  let edge:HTMLElement|null=null;

  function release(){
    pressed?.removeAttribute('data-touch-pressed');
    pressed=null;
  }
  function cancel(){
    release();
    edge=null;
  }
  function back(layer:HTMLElement){
    if(layer.hasAttribute('data-closing'))return;
    const field=document.activeElement;
    if(field instanceof HTMLElement && layer.contains(field) && field.matches('input,textarea,[contenteditable=true]')){
      field.blur();
      return;
    }
    const previous=layer.querySelector('.eq-detail,.v-back') &&
      layer.querySelector<HTMLButtonElement>('.eq-body header button:first-child,.v-back');
    if(previous)previous.click();
    else if(layer instanceof HTMLDialogElement){
      if(layer.dispatchEvent(new Event('cancel',{cancelable:true})))layer.close();
    }else layer.querySelector<HTMLButtonElement>('[data-sheet-close]')?.click();
  }
  document.addEventListener('pointerdown',event=>{
    cancel();
    document.documentElement.toggleAttribute('data-touch',event.pointerType!=='mouse');
    if(!event.isPrimary||event.pointerType!=='touch'||!(event.target instanceof Element))return;
    x=event.clientX;y=event.clientY;
    pressed=event.target.closest<HTMLElement>('button:enabled,[role=checkbox],input[type=checkbox]');
    pressed?.setAttribute('data-touch-pressed','');
    if(x<32&&!event.target.closest('input,textarea,select,[contenteditable=true],[role=slider]'))
      edge=event.target.closest<HTMLElement>('dialog[open],.arcana-modal');
  },true);
  document.addEventListener('pointermove',event=>{
    if(event.pointerType!=='touch')return;
    if(Math.hypot(event.clientX-x,event.clientY-y)>9)release();
    if(Math.abs(event.clientY-y)>32)edge=null;
  },true);
  document.addEventListener('pointerup',event=>{
    if(edge?.isConnected && event.clientX-x>80 && Math.abs(event.clientY-y)<32)back(edge);
    cancel();
  },true);
  document.addEventListener('pointercancel',cancel,true);
  document.addEventListener('scroll',cancel,true);
  window.addEventListener('blur',cancel);
  document.addEventListener('keydown',event=>{
    document.documentElement.removeAttribute('data-touch');
    if(event.key!=='Escape'||event.defaultPrevented||document.querySelector('dialog[open]'))return;
    const layer=document.querySelector<HTMLElement>('.arcana-modal:not([inert] *)');
    if(layer){event.preventDefault();back(layer)}
  });
  // Guard only committing actions. Repeated taps on steppers and toggles are intentional.
  document.addEventListener('click',event=>{
    if(!(event.target instanceof Element))return;
    const button=event.target.closest('button[type=submit],.v-action,.completion-continue,button:has(>.habit-task-check),.todo-row-check,.focus-setup-start,.eq-preview button,.trade-action');
    if(!button)return;
    const at=performance.now();
    if(last?.button===button && at-last.at<350){
      event.stopImmediatePropagation();
      event.preventDefault();
      return;
    }
    last={button,at};
  },true);
}
