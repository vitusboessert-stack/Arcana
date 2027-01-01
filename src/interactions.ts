// A pan must cancel the pressed state even when WebKit keeps :active until touchend.
export function installInteractions() {
  // Rest decorative loops independently of gameplay clocks and transitions.
  let restTimer: number | undefined;
  let scrollTimer: number | undefined;
  const root = document.documentElement;
  function rest() {
    if (root.hasAttribute('data-scene-idle')) return;
    root.setAttribute('data-scene-idle', '');
    document.dispatchEvent(new Event('arcana:rest'));
    // Village walks use SVG motion paths, which ignore CSS animation-play-state.
    document.querySelectorAll<SVGSVGElement>('svg.v-effects').forEach(svg => svg.pauseAnimations());
  }
  function wake() {
    window.clearTimeout(restTimer);
    if (document.hidden) return rest();
    if (root.hasAttribute('data-scene-idle')) {
      root.removeAttribute('data-scene-idle');
      document.dispatchEvent(new Event('arcana:wake'));
      document.querySelectorAll<SVGSVGElement>('svg.v-effects').forEach(svg => svg.unpauseAnimations());
    }
    restTimer = window.setTimeout(rest, 12000);
  }
  for (const event of ['visibilitychange', 'pointerdown', 'keydown', 'wheel']) {
    document.addEventListener(event, wake, {capture:true, passive:true});
  }
  window.addEventListener('pageshow', wake);
  window.addEventListener('pagehide', rest);
  wake();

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
  document.addEventListener('scroll', () => {
    cancel();
    // Avoid repainting animated SVGs underneath a moving list or sheet.
    // Calendar centering and scroll restoration need no global style invalidation.
    if (scrollTimer === undefined) {
      if (!document.querySelector('.painted-camp-frame,.focus-scene,.v-effects,.house-art')) return;
      root.setAttribute('data-scene-scroll', '');
    }
    window.clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(() => {
      root.removeAttribute('data-scene-scroll');
      scrollTimer = undefined;
    }, 160);
  }, {capture:true, passive:true});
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
    const button=event.target.closest('button[type=submit],.v-action,.completion-continue,.habit-check-button,.todo-row-check,.focus-setup-start,.eq-preview button,.trade-action');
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
