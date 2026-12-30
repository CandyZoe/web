CandyUI.register('contextmenu',{
  variants:{classic:'快捷菜单',hologram:'全息菜单',ceramic:'陶瓷菜单',neon:'霓虹菜单',obsidian:'曜石仪表 · CONTEXTMENU','porcelain-3d':'浮雕陶瓷 · CONTEXTMENU',levitation:'磁悬浮舱 · CONTEXTMENU'},
  create(ctx){
    const {root:r,options:o,signal,emit}=ctx;
    let disabled=!!o.disabled,items=normalize(o.items),active=-1;
    const wrap=document.createElement('div'),menu=document.createElement('div'),empty=document.createElement('p'),hint=document.createElement('span');
    wrap.className='cm-wrap';wrap.tabIndex=0;wrap.setAttribute('aria-label',o.label??'快捷菜单');hint.className='cm-hint';hint.textContent='右键打开快捷菜单 · Shift+F10';menu.className='cm-menu';menu.setAttribute('role','menu');menu.setAttribute('aria-label',o.label??'快捷菜单');empty.className='cm-empty';r.append(wrap);wrap.append(hint,menu,empty);
    function normalize(value){return(Array.isArray(value)?value:[]).map((item,index)=>({...item,id:String(item.id??index),label:String(item.label??item.title??item.id??index),shortcut:String(item.shortcut??''),disabled:!!item.disabled}))}
    function selectable(){return items.filter(item=>!item.disabled)}
    function select(item){if(disabled||!item||item.disabled)return false;emit('select',{id:item.id,item:{...item}});close();return true}
    function paint(){menu.replaceChildren();empty.textContent=items.length?'':'暂无菜单项';empty.hidden=!!items.length;for(const item of items){const button=document.createElement('button'),label=document.createElement('span'),shortcut=document.createElement('small');button.type='button';button.className='cm-item';button.setAttribute('role','menuitem');button.setAttribute('aria-disabled',String(item.disabled));button.disabled=disabled||item.disabled;label.textContent=item.label;shortcut.textContent=item.shortcut;button.append(label,shortcut);button.addEventListener('click',()=>select(item),{signal});menu.append(button)}menu.hidden=true}
    function open(x=0,y=0){if(disabled)return false;paint();const width=menu.offsetWidth||220,height=menu.offsetHeight||Math.min(240,items.length*40+12),left=Math.max(0,Math.min(Number(x)||0,(window.innerWidth||width)-width-8)),top=Math.max(0,Math.min(Number(y)||0,(window.innerHeight||height)-height-8));menu.style.left=left+'px';menu.style.top=top+'px';menu.hidden=false;const options=[...menu.querySelectorAll('[role=menuitem]:not(:disabled)')];active=options.length?0:-1;if(options[active])options[active].focus();return true}
    function close(){menu.hidden=true;active=-1;return true}
    function move(direction){const options=[...menu.querySelectorAll('[role=menuitem]:not(:disabled)')];if(!options.length)return false;active=(active+direction+options.length)%options.length;options[active].focus();return true}
    function setItems(value){items=normalize(value);close();paint()}
    wrap.addEventListener('contextmenu',event=>{event.preventDefault();open(event.clientX,event.clientY)},{signal});
    wrap.addEventListener('keydown',event=>{if(event.key==='ContextMenu'||(event.shiftKey&&event.key==='F10')){event.preventDefault();open(0,0)}else if(menu.hidden)return;else if(event.key==='ArrowDown'){event.preventDefault();move(1)}else if(event.key==='ArrowUp'){event.preventDefault();move(-1)}else if(event.key==='Enter'){event.preventDefault();const options=[...menu.querySelectorAll('[role=menuitem]:not(:disabled)')];if(options[active])select(selectable()[active])}else if(event.key==='Escape'){event.preventDefault();close()}},{signal});
    document.addEventListener('pointerdown',event=>{if(!wrap.contains(event.target))close()},{signal});
    paint();
    return{open,close,setItems,disable(value=true){disabled=!!value;close();paint()},variantChanged:paint}
  }
});
