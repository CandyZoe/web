// Reusable parameter inspector; the exported code is also the editable source.
// Only a JSON options object is parsed. No arbitrary JavaScript is evaluated.
(function(g){
  'use strict';
  const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
  const code=(name,opts)=>'CandyUI.'+name+'.render('+JSON.stringify({elem:'#target',...opts},null,2)+');';
  const clean=opts=>Object.fromEntries(Object.entries(opts).filter(([k,v])=>k!=='elem'&&!k.startsWith('on')&&typeof v!=='function'));
  const colors={backgroundColor:'--pm-panel',textColor:'--pm-text',accentColor:'--pm-accent',borderColor:'--pm-edge'};
  function defaultColor(root,key,fallback){
    const c=getComputedStyle(root).getPropertyValue(colors[key]).trim();
    return /^#[0-9a-f]{6}$/i.test(c)?c:fallback;
  }
  function parse(name,source){
    const trimmed=source.trim(),prefix='CandyUI.'+name+'.render(';
    let json=trimmed;
    if(trimmed.startsWith(prefix)){if(!/\)\s*;?$/.test(trimmed))throw new Error('调用代码缺少结束括号');json=trimmed.slice(prefix.length).replace(/\)\s*;?$/,'');}
    const opts=JSON.parse(json);
    if(!opts||typeof opts!=='object'||Array.isArray(opts))throw new Error('参数必须是 JSON 对象');
    for(const key of Object.keys(opts))if(key==='__proto__'||key==='constructor'||key==='prototype'||key.startsWith('on')||key==='action')throw new Error('调试代码仅支持数据参数：'+key);
    delete opts.elem;
    if(opts.variant!==undefined&&!CandyUI[name].variants().includes(opts.variant))throw new Error('未知样式 '+opts.variant);
    CandyUI.styles.validate(name,opts.style||{});
    return opts;
  }
  function mount(host,{name,getInstance,getOptions,applyOptions,onUpdate}){
    host.replaceChildren();
    let rows=new Map(),groupDefs=CandyUI.styles.schema(name),dirty=false;
    const toolbar=el('div','cui-parameter-bar'),title=el('strong','','样式参数'),reset=el('button','cui-parameter-btn','恢复主题默认');
    reset.type='button';toolbar.append(title,reset);host.append(toolbar);
    const status=el('div','cui-parameter-status','代码中的 null 表示继承主题；灰色数值为建议输入值');status.setAttribute('role','status');
    const groups=[['外观与材质',groupDefs.slice(0,4)],['文字与尺寸',groupDefs.slice(4,15)],['立体与动效',groupDefs.slice(15,20)],['控件专属',groupDefs.slice(20)]];
    for(const [label,defs] of groups){
      if(!defs.length)continue;
      const area=el('details','cui-parameter-group'),header=el('summary','',label),grid=el('div','cui-parameter-grid');area.open=label==='外观与材质'||label==='控件专属';
      area.append(header,grid);host.append(area);
      for(const d of defs){
        const row=el('div','cui-parameter-row'),lab=el('label','cui-parameter-label'),sub=el('small','',d.key),controls=el('div','cui-parameter-controls'),restore=el('button','cui-parameter-restore','↺');
        const id='cui-param-'+name+'-'+d.key+'-'+Math.random().toString(36).slice(2,8);
        lab.append(el('span','',d.label),sub);lab.htmlFor=id;restore.type='button';restore.title='恢复 '+d.label+' 的主题默认值';restore.setAttribute('aria-label',restore.title);
        let field,swatch,range;
        if(d.type==='select'){
          field=el('select');field.append(new Option('默认',''),...d.choices.map(v=>new Option(String(v),String(v))));
          field.addEventListener('change',()=>change(d,field.value===''?null:Number(field.value)));
        }else if(d.type==='boolean'){
          field=el('select');field.append(new Option('默认',''),new Option('启用','true'),new Option('关闭','false'));
          field.addEventListener('change',()=>change(d,field.value===''?null:field.value==='true'));
        }else if(d.type==='number'){
          field=el('input');field.type='number';field.min=d.min;field.max=d.max;field.step=d.step;field.placeholder=String(d.suggestion);
          range=el('input','cui-parameter-range');range.type='range';range.min=d.min;range.max=d.max;range.step=d.step;range.setAttribute('aria-label',d.label+' 滑条');
          field.addEventListener('change',()=>change(d,field.value===''?null:Number(field.value)));
          range.addEventListener('input',()=>change(d,Number(range.value)));
          controls.append(range);
        }else{
          field=el('input');field.type='text';field.placeholder=d.suggestion;
          if(d.type==='color'){
            swatch=el('input','cui-parameter-swatch');swatch.type='color';swatch.setAttribute('aria-label',d.label+' 颜色选择');controls.append(swatch);
            swatch.addEventListener('input',()=>change(d,swatch.value));
          }
          field.addEventListener('change',()=>change(d,field.value.trim()||null));
        }
        field.id=id;field.dataset.styleKey=d.key;field.setAttribute('aria-label',d.label);
        if(d.unit)field.title=d.unit;controls.append(field,restore);row.append(lab,controls);grid.append(row);
        rows.set(d.key,{d,row,field,swatch,range,restore});
        restore.addEventListener('click',()=>change(d,null));
      }
    }
    host.append(status);
    const codeArea=el('div','cui-parameter-code'),codeHeader=el('div','cui-parameter-bar'),codeTitle=el('strong','','可编辑调用代码'),apply=el('button','cui-parameter-btn cui-primary','应用代码'),copy=el('button','cui-parameter-btn','复制'),source=el('textarea','cui-parameter-source');
    source.spellcheck=false;source.setAttribute('aria-label','可编辑调用代码');source.rows=16;
    codeHeader.append(codeTitle,apply,copy);codeArea.append(codeHeader,source);host.append(codeArea);
    source.addEventListener('input',()=>{dirty=true;status.textContent='代码有未应用修改，点击「应用代码」生效。';});
    function snapshot(){const opts=clean(getOptions()),current=getInstance()?.getStyle?.()||{},style=Object.fromEntries(groupDefs.map(d=>[d.key,current[d.key]??null]));return {...opts,style};}
    function updateField(key){
      const instance=getInstance();if(!instance)return;
      const {d,row,field,swatch,range,restore}=rows.get(key),style=instance.getStyle(),v=style[key],isSet=v!==undefined;
      row.classList.toggle('is-set',isSet);restore.disabled=!isSet;
      field.value=isSet?String(v):'';
      if(swatch)swatch.value=isSet&&/^#[0-9a-f]{6}$/i.test(v)?v:defaultColor(instance.root,d.key,d.suggestion);
      if(range)range.value=isSet?String(v):String(d.suggestion);
      if(!isSet&&d.type==='color')field.placeholder=defaultColor(instance.root,d.key,d.suggestion);
    }
    function refresh(force=false){
      for(const key of rows.keys())updateField(key);
      if(force||!dirty){source.value=code(name,snapshot());dirty=false;}
      onUpdate?.(code(name,snapshot()));
    }
    function change(d,v){
      try{
        getInstance().setStyle({[d.key]:v});
        refresh();
        status.textContent=dirty?'参数已调整；代码仍有未应用修改。':d.label+(v===null?' · 已恢复默认':' · 已实时更新');
      }catch(e){status.textContent='参数错误：'+e.message;updateField(d.key);}
    }
    reset.onclick=()=>{getInstance().resetStyle();refresh();status.textContent='已恢复主题默认样式';};
    apply.onclick=()=>{
      try{
        const opts=parse(name,source.value),current=snapshot(),next={...opts,variant:opts.variant||current.variant,style:opts.style||{}};
        const {style:currentStyle,...a}=current,{style:nextStyle,...b}=next;
        if(JSON.stringify(a)===JSON.stringify(b)){const normalized=CandyUI.styles.validate(name,nextStyle);getInstance().resetStyle();getInstance().setStyle(normalized);}
        else applyOptions(next);
        dirty=false;refresh(true);status.textContent='代码已应用';
      }catch(e){status.textContent='代码未应用：'+e.message;}
    };
    copy.onclick=async()=>{try{await navigator.clipboard.writeText(source.value);status.textContent='代码已复制';}catch{source.select();status.textContent='已选中代码，请按 Ctrl+C 复制';}};
    refresh(true);return {refresh};
  }
  g.CandyStyleEditor={mount,code};
})(window);
