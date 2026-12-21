// Instance-local configuration. An omitted or null property uses the variant default.
(function(C){
  'use strict';
  const num=(key,label,min,max,step=1,unit='px',suggestion=undefined)=>({key,label,type:'number',min,max,step,unit,suggestion});
  const color=(key,label,suggestion)=>({key,label,type:'color',suggestion});
  const boolean=(key,label,suggestion)=>({key,label,type:'boolean',suggestion});
  const common=[
    color('backgroundColor','主体材质颜色','#526d80'),
    color('textColor','文字颜色','#ffffff'),
    color('accentColor','选中 / 重点颜色','#54c8d2'),
    color('borderColor','边框颜色','#7894a8'),
    num('fontSize','字号',10,40,1,'px',16),
    {key:'fontWeight',label:'字重',type:'select',choices:[400,500,600,700,800],suggestion:600},
    {key:'fontFamily',label:'字体',type:'text',suggestion:'system-ui, sans-serif'},
    num('lineHeight','行高倍数',1,2.5,.1,'',1.5),
    num('letterSpacing','字间距',-1,5,.1,'px',0),
    num('width','组件宽度',40,1200,1,'px',260),
    num('minHeight','组件最小高度',20,800,1,'px',48),
    num('borderRadius','圆角半径',0,48,1,'px',12),
    num('borderWidth','边框厚度',0,8,1,'px',2),
    num('paddingX','水平内边距',0,48,1,'px',14),
    num('paddingY','垂直内边距',0,48,1,'px',10),
    num('depth','实体厚度',0,16,1,'px',5),
    num('glow','光晕强度',0,100,5,'%',30),
    num('opacity','整体不透明度',10,100,5,'%',100),
    num('motionDuration','反馈动画时长',40,1500,10,'ms',260),
    boolean('motionEnabled','启用交互动画',true)
  ];
  const detail={
    button:[color('hoverColor','悬停颜色','#5a859e'),color('pressedColor','按下颜色','#25475b'),color('disabledColor','禁用颜色','#677681'),num('pressDepth','按压行程',0,12,1,'px',4),num('buttonHeight','键帽最小高度',24,160,1,'px',48)],
    input:[num('fieldHeight','输入框高度',28,120,1,'px',42)],
    checkbox:[color('selectedColor','勾选背景','#4b8694'),num('markSize','勾选框尺寸',18,52,1,'px',28)],
    radio:[color('selectedColor','选中背景','#4b8694'),num('markSize','单选圆尺寸',18,52,1,'px',28)],
    switch:[color('selectedColor','开启槽色','#398890'),color('thumbColor','滑块颜色','#b4d6d8'),num('switchWidth','开关长度',48,160,1,'px',76),num('switchHeight','开关高度',24,64,1,'px',36)],
    slider:[color('trackColor','未填充轨道颜色','#526674'),color('thumbColor','滑块颜色','#a6b8be'),num('trackHeight','滑轨厚度',4,24,1,'px',12),num('thumbSize','滑块尺寸',12,42,1,'px',26)],
    dial:[color('knobColor','旋钮帽颜色','#a6b8be'),color('needleColor','指针颜色','#f7b65e'),num('diameter','旋钮直径',80,360,1,'px',160),num('needleWidth','指针宽度',2,12,1,'px',5)],
    lever:[color('handleColor','手柄颜色','#a6b8be'),num('handleSize','拨杆手柄尺寸',22,60,1,'px',38)],
    gauge:[color('needleColor','指针颜色','#f7b65e'),num('diameter','表盘直径',80,360,1,'px',148),num('needleWidth','指针宽度',2,12,1,'px',4)],
    segmented:[num('itemHeight','选项高度',24,96,1,'px',42),num('itemGap','选项间距',0,20,1,'px',5)],
    tabs:[num('itemHeight','标签高度',24,96,1,'px',42),num('itemGap','标签间距',0,20,1,'px',5)],
    select:[num('fieldHeight','选择框高度',28,120,1,'px',42)],
    progress:[num('trackHeight','进度槽厚度',8,54,1,'px',22)],
    label:[num('badgeHeight','铭牌最小高度',20,80,1,'px',34)],
    card:[num('cardHeight','卡片最小高度',90,500,1,'px',180)],
    table:[color('headerColor','表头颜色','#526d80'),color('rowColor','数据行颜色','#27394b'),color('selectedColor','选中行颜色','#306d78'),num('rowHeight','数据行高度',28,80,1,'px',36),num('headerHeight','表头高度',28,80,1,'px',40)],
    accordion:[num('itemHeight','标题高度',28,100,1,'px',44),num('itemGap','面板间距',0,28,1,'px',10)],
    breadcrumb:[num('itemHeight','路径节点高度',24,90,1,'px',38),num('itemGap','节点间距',0,24,1,'px',6)],
    carousel:[num('slideHeight','内容区最小高度',80,480,1,'px',140)],
    cascader:[num('itemHeight','选项高度',26,90,1,'px',38),num('columnWidth','列宽',80,300,1,'px',115)],
    colorpicker:[num('swatchSize','色板色块直径',18,48,1,'px',32),num('sampleHeight','颜色预览高度',36,180,1,'px',76)],
    datepicker:[num('dayHeight','日期键高度',26,64,1,'px',34),num('itemGap','日期键间距',0,12,1,'px',5)],
    daterange:[num('fieldHeight','日期输入高度',28,90,1,'px',42)],
    descriptions:[num('rowHeight','属性行最小高度',30,100,1,'px',45),num('labelWidth','名称列宽度',22,65,1,'%',35)],
    dropdown:[num('itemHeight','选项高度',28,100,1,'px',44)],
    form:[num('fieldHeight','字段高度',28,100,1,'px',42),num('itemGap','字段间距',0,30,1,'px',12)],
    loading:[num('spinnerSize','加载器尺寸',24,110,1,'px',54),num('cycleDuration','循环周期',300,3500,50,'ms',1100)],
    login:[num('fieldHeight','输入框高度',28,100,1,'px',44),num('buttonHeight','提交按钮高度',28,100,1,'px',46)],
    menu:[num('itemHeight','菜单条目高度',28,96,1,'px',38),num('itemGap','条目间距',0,24,1,'px',7)],
    modal:[num('dialogWidth','弹窗宽度',220,800,1,'px',380)],
    pagination:[num('pageSize','分页键尺寸',26,60,1,'px',36),num('itemGap','分页键间距',0,16,1,'px',6)],
    rating:[num('starSize','星标字号',16,50,1,'px',30),num('itemGap','星标间距',0,16,1,'px',4)],
    skeleton:[num('lineHeightPx','占位条高度',6,30,1,'px',12),num('cycleDuration','扫光周期',300,3500,50,'ms',1800)],
    steps:[num('nodeSize','步骤节点尺寸',24,60,1,'px',34)],
    timeline:[num('itemGap','时间节点间距',2,35,1,'px',12)],
    timepicker:[num('fieldHeight','时间输入高度',28,100,1,'px',42),num('readoutSize','数字显示字号',12,32,1,'px',21)],
    toast:[num('messageWidth','提示消息宽度',150,600,1,'px',300)],
    tooltip:[num('tipWidth','提示最大宽度',100,420,1,'px',240)],
    transfer:[num('listHeight','列表最小高度',80,360,1,'px',140),num('itemHeight','列表项高度',28,70,1,'px',36)],
    tree:[num('indent','层级缩进',10,32,1,'px',18)],
    upload:[num('dropHeight','拖放区最小高度',70,260,1,'px',120)]
  };
  const vars={backgroundColor:'--cu-background-color',textColor:'--cu-text-color',accentColor:'--cu-accent-color',borderColor:'--cu-border-color'};
  const keyVar=key=>vars[key]||'--cu-'+key.replace(/[A-Z]/g,l=>'-'+l.toLowerCase());
  const schema=name=>{
    return [...new Map([...common,...(Object.hasOwn(detail,name)?detail[name]:[])].map(x=>[x.key,x])).values()].map(x=>({...x,choices:x.choices?.slice()}));
  };
  function validate(name,patch){
    if(!patch||typeof patch!=='object'||Array.isArray(patch))throw new TypeError('style must be an object');
    const defs=new Map(schema(name).map(d=>[d.key,d])),result={};
    for(const [key,v] of Object.entries(patch)){
      const d=defs.get(key);if(!d)throw new Error('Unsupported style property: '+key);
      if(v===null){result[key]=null;continue;}
      if(d.type==='number'&&(typeof v!=='number'||!Number.isFinite(v)||v<d.min||v>d.max))throw new RangeError(key+' must be '+d.min+'–'+d.max);
      if(d.type==='color'&&(typeof v!=='string'||v.length>90||!CSS.supports('color',v)||/var\(|currentcolor|inherit|initial|unset|revert/i.test(v)))throw new TypeError(key+' must be a CSS color');
      if(d.type==='boolean'&&typeof v!=='boolean')throw new TypeError(key+' must be boolean');
      if(d.type==='select'&&!d.choices.includes(v))throw new RangeError(key+' is invalid');
      if(d.type==='text'&&(typeof v!=='string'||!v.trim()||v.length>120||/[;{}<>]/.test(v)))throw new TypeError(key+' is invalid');
      result[key]=v;
    }
    return result;
  }
  function attach(name,root,initial={}){
    const defs=new Map(schema(name).map(d=>[d.key,d]));let style={};
    function apply(next){
      const previous=style;style=next;
      for(const key of Object.keys(previous))if(!Object.hasOwn(next,key))root.style.removeProperty(keyVar(key));
      for(const [key,v] of Object.entries(next)){
        const d=defs.get(key);
        root.style.setProperty(keyVar(key),d.type==='number'?String(v)+d.unit:String(v));
      }
      if(Object.keys(next).length)root.dataset.candyStyle=Object.keys(next).join(' ');else delete root.dataset.candyStyle;
      // Cancel outstanding imperative feedback when animations are explicitly turned off.
      if(next.motionEnabled===false){root.dataset.candyCustomMotion='off';root.getAnimations?.({subtree:true}).forEach(a=>a.cancel());}
      else delete root.dataset.candyCustomMotion;
      root.dispatchEvent(new CustomEvent('candy:style',{detail:{...style}}));
      return {...style};
    }
    function setStyle(patch){const normalized=validate(name,patch),next={...style};for(const [key,v] of Object.entries(normalized)){if(v===null)delete next[key];else next[key]=v;}return apply(next);}
    setStyle(initial);
    return {setStyle,getStyle:()=>({...style}),resetStyle:()=>apply({})};
  }
  C.styles={schema,validate,attach};
})(CandyUI);
