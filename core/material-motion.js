/* Material-only motion. State events are emitted by the real components, not the preview.
   No animation loop; cancellation and event listeners belong to the component lifecycle. */
(function(C){
  'use strict';
  const families=new Set(['obsidian','porcelain-3d','levitation']);
  const profiles={
    obsidian:{duration:170,easing:'cubic-bezier(.2,.7,.2,1)',frames:[{translate:'0 3px',scale:'.985'},{translate:'0 0',scale:'1'}]},
    'porcelain-3d':{duration:330,easing:'cubic-bezier(.18,.85,.23,1)',frames:[{scale:'.94'},{scale:'1.025',offset:.6},{scale:'1'}]},
    levitation:{duration:270,easing:'cubic-bezier(.18,.8,.2,1)',frames:[{translate:'0 5px',opacity:.75},{translate:'0 -2px',opacity:1,offset:.75},{translate:'0 0',opacity:1}]}
  };
  const selected={
    checkbox:'.cc-mark',radio:'input:checked+.cc-mark',switch:'.cc-mark',
    segmented:'.c19-seg-item[aria-pressed=true]',tabs:'.cn-item[aria-selected=true]',
    accordion:'.candy-acc-head[aria-expanded=true]',breadcrumb:'.cn-item[aria-current=page]',
    menu:'.cn-item[aria-pressed=true]',dropdown:'.cn-trigger',
    datepicker:'.cd-calendar button[aria-pressed=true]',pagination:'button[aria-current=page]',
    cascader:'.ccas-option[aria-selected=true]',tree:'.ctree-label[aria-pressed=true]',
    steps:'.csteps-item[data-state=active] .csteps-index',timeline:'.ct-item[aria-current=step]',
    rating:'.c19-rating-star[data-fill]:not([data-fill="0"])',colorpicker:'.color-sample',
    daterange:'.cdrange',timepicker:'output',transfer:'.ctran-actions',descriptions:'.cdesc-grid',
    upload:'.cd-drop',table:'tbody tr:has(input:checked)',select:'select',
    label:'span',login:'.cl-panel button[type=submit]',form:'button[type=submit]'
  };
  function attach(name,root,signal){
    let animation=null,frame=0;
    const allowed=()=>root.style.getPropertyValue('--cu-motion-enabled')!=='false'&&families.has(root.dataset.variant)&&C.quality?.shouldAnimate()!==false&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function clear(){if(animation){animation.cancel();animation=null;}if(frame){cancelAnimationFrame(frame);frame=0;}}
    function play(target,frames,options){if(!target||!allowed()||typeof target.animate!=='function')return;clear();const duration=parseFloat(root.style.getPropertyValue('--cu-motion-duration'));animation=target.animate(frames,Number.isFinite(duration)?{...options,duration}:options);const running=animation;running.onfinish=()=>{if(animation===running)animation=null;};}
    root.addEventListener('candy:change',e=>{
      if(e.target!==root||!allowed()||!selected[name])return;
      const profile=profiles[root.dataset.variant],matches=root.querySelectorAll(selected[name]);
      // Keep dense data rows stable; only the last selected item receives feedback.
      const target=matches[matches.length-1];play(target,profile.frames,{duration:profile.duration,easing:profile.easing});
    },{signal});
    root.addEventListener('candy:click',e=>{
      if(e.target!==root||name!=='button'||!allowed())return;
      const p=profiles[root.dataset.variant];play(root.querySelector('.candy-button-face'),p.frames,{duration:p.duration,easing:p.easing});
    },{signal});
    if(name==='login'||name==='form')root.addEventListener('candy:invalid',e=>{
      if(e.target!==root)return;play(root.querySelector(name==='login'?'.cl-panel':'form'),[{translate:'0 0'},{translate:'-3px 0'},{translate:'3px 0'},{translate:'0 0'}],{duration:200,easing:'ease-out'});
    },{signal});
    if(['button','dial','lever','gauge','colorpicker'].includes(name)){
      root.addEventListener('pointermove',e=>{
        if(!allowed()||e.pointerType!=='mouse')return;
        const target=root.getBoundingClientRect();if(!target.width||!target.height)return;
        const x=Math.max(0,Math.min(100,(e.clientX-target.left)/target.width*100)),y=Math.max(0,Math.min(100,(e.clientY-target.top)/target.height*100));
        if(frame)cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{frame=0;root.style.setProperty('--pm-glint-x',x.toFixed(1)+'%');root.style.setProperty('--pm-glint-y',y.toFixed(1)+'%');});
      },{signal});
      root.addEventListener('pointerleave',()=>{if(frame)cancelAnimationFrame(frame);frame=0;root.style.removeProperty('--pm-glint-x');root.style.removeProperty('--pm-glint-y');},{signal});
    }
    signal.addEventListener('abort',clear,{once:true});
  }
  C.materialMotion={attach};
})(CandyUI);
